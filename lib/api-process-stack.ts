import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as logs from 'aws-cdk-lib/aws-logs'


export class ApiProcessStack extends cdk.Stack {

    public readonly queue: sqs.Queue;
    public readonly dynamoTable: dynamodb.Table;

    constructor(scope: Construct, id: string, props: cdk.StackProps, suffixDeveloper: string = "") {
      super(scope, id, props);
    
      const cloudwatch_create_log_groups = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "logs:CreateLogGroup",
            "logs:CreateLogStream",
            "logs:PutLogEvents"
        ],
        resources: [
          `arn:aws:logs:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:*`
        ]
      });

      this.queue = this.createQueue(suffixDeveloper);
      this.dynamoTable = this.createDynamoTable(suffixDeveloper);
      
      const lambdaRegistry = this.createLambdaRegistry(this.dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaSendTask = this.createLambdaSendTask(this.queue, this.dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const api = this.createApiRest(suffixDeveloper);
      const auth = this.apiAuthorizer(suffixDeveloper);

      this.addMethodApiLambda(api, 'registry', 'POST', lambdaRegistry, auth, suffixDeveloper);

      this.addMethodApiLambda(api, 'send', 'POST', lambdaSendTask, auth, suffixDeveloper);

      // const auth = this.apiAuthorizer(suffixDeveloper);

        // this.addRouteInsert(apiGateway, auth, suffixDeveloper);
        // this.addRouteInsert(apiGateway, suffixDeveloper);

    }


    private createQueue(suffixDeveloper: string){
        const queuedlq = new sqs.Queue(this, `queue-des-dlq-fifo${suffixDeveloper}`, {
          visibilityTimeout: cdk.Duration.seconds(300), 
          queueName: `queue-des-dlq${suffixDeveloper}.fifo`, 
          fifo: true,
          contentBasedDeduplication: true,
          retentionPeriod: cdk.Duration.days(14)
        });
    
        return new sqs.Queue(this, `queue-des${suffixDeveloper}`, {
           visibilityTimeout: cdk.Duration.seconds(300), 
           queueName: `queue-des${suffixDeveloper}.fifo`, 
           fifo: true,
           deadLetterQueue: {
            maxReceiveCount: 1,
            queue: queuedlq
          },
          contentBasedDeduplication: true,
          retentionPeriod: cdk.Duration.days(14)
        });
      }
    
      private createDynamoTable(suffixDeveloper: string){
        return new dynamodb.Table(this, `table-des${suffixDeveloper}`, {
          tableName: `table-des${suffixDeveloper}`,
          partitionKey: { name: 'rowid', type: dynamodb.AttributeType.STRING },
          billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
          removalPolicy: cdk.RemovalPolicy.DESTROY
        });
      }
    
      private createLambdaRegistry(table: dynamodb.Table, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){
        const lambdaRegistryRole = new iam.Role(this, `lambda-role-registry-des-handler${suffixDeveloper}`, {
          assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
          roleName: `lambda-role-registry-des${suffixDeveloper}`,
          description: 'Rol para función lambda que ingresa registros en sqs y dynamodb.',
        });
    
        const dynamo_put_item_policy = new iam.PolicyStatement({
          effect: iam.Effect.ALLOW,
          actions:[
            'dynamodb:PutItem','dynamodb:Query', 'dynamodb:Scan', 'dynamodb:GetItem', 'dynamodb:BatchGetItem'
          ],
          resources:[
              `${table.tableArn}`,
              `${table.tableArn}/*`
          ]
        });
    
        lambdaRegistryRole.addToPolicy(dynamo_put_item_policy);
        lambdaRegistryRole.addToPolicy(cloudwatch);
    
    
        return new lambda.Function(this, `RegistryDesHandler${suffixDeveloper}`, {
          functionName: `RegistryDes${suffixDeveloper}`,
          runtime: lambda.Runtime.PYTHON_3_9,
          code: lambda.Code.fromAsset('lambda/api-process'),
          handler: 'registry.lambda_handler',
          role: lambdaRegistryRole,
          timeout: cdk.Duration.seconds(20),
          environment:{
            "TABLE_NAME": table.tableName
          }
        });
      }


      private createLambdaSendTask(queue: sqs.Queue, table: dynamodb.Table, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){
        const lambdaSendTaskRole = new iam.Role(this, `lambda-role-send-task-des-handler${suffixDeveloper}`, {
          assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
          roleName: `lambda-role-send-task-des${suffixDeveloper}`,
          description: 'Rol para función lambda que envía las ejecuciones de las fotos.',
        });
    
        const dynamo_put_item_policy = new iam.PolicyStatement({
          effect: iam.Effect.ALLOW,
          actions:[
            'dynamodb:PutItem','dynamodb:Query', 'dynamodb:Scan', 'dynamodb:GetItem', 'dynamodb:BatchGetItem'
          ],
          resources:[
              `${table.tableArn}`,
              `${table.tableArn}/*`
          ]
        });

        const sqs_put_item_policy = new iam.PolicyStatement({
          effect:iam.Effect.ALLOW,
          actions:[
              'sqs:SendMessage'
          ],
          resources:[
              `${queue.queueArn}`
          ]
        });
    
        lambdaSendTaskRole.addToPolicy(dynamo_put_item_policy);
        lambdaSendTaskRole.addToPolicy(sqs_put_item_policy);
        lambdaSendTaskRole.addToPolicy(cloudwatch);
    
    
        return new lambda.Function(this, `SendTaskDesHandler${suffixDeveloper}`, {
          functionName: `SendTaskDes${suffixDeveloper}`,
          runtime: lambda.Runtime.PYTHON_3_9,
          code: lambda.Code.fromAsset('lambda/api-process'),
          handler: 'send_task.lambda_handler',
          role: lambdaSendTaskRole,
          timeout: cdk.Duration.seconds(20),
          environment:{
            "TABLE_NAME": table.tableName,
            "QUEUE_URL": queue.queueUrl
          }
        });
      }

      private createApiRest(suffixDeveloper: string){

        const logGroup = new logs.LogGroup(this, `log-group-backend-des${suffixDeveloper}`, {
          logGroupName: `/aws/api-gateway/backend-des${suffixDeveloper}`,
          retention: logs.RetentionDays.ONE_WEEK,
          removalPolicy: cdk.RemovalPolicy.DESTROY
        });

        return new apigateway.RestApi(this, `backend-des${suffixDeveloper}`, {
            restApiName: `backend-des${suffixDeveloper}`,
            description: 'Api para backend en DES 2023',
            endpointTypes: [apigateway.EndpointType.REGIONAL],
            deployOptions: {
              accessLogDestination: new apigateway.LogGroupLogDestination(logGroup),
              accessLogFormat: apigateway.AccessLogFormat.clf(),
              dataTraceEnabled: true,
              loggingLevel: apigateway.MethodLoggingLevel.ERROR, // Habilitar logs de nivel de error
              stageName: 'prod',
            }
        });
      }

      private addMethodApiLambda(api: apigateway.RestApi, resource: string, method: string, lambda: lambda.Function, auth: apigateway.RequestAuthorizer, suffixDeveloper: string){
        api.root
        .addResource(resource)
        .addMethod(
            method, 
            new apigateway.LambdaIntegration(lambda),
            {authorizer: auth}
        );

        lambda.addPermission(`ApiGatewayInvoke${resource}${suffixDeveloper}`, {
            action: 'lambda:InvokeFunction',
            principal: new iam.ServicePrincipal('apigateway.amazonaws.com'),
            sourceArn: api.arnForExecuteApi(),
          });
      }

      private apiAuthorizer(suffixDeveloper: string){
        const ssmPermission = new iam.PolicyStatement({
          actions: ["ssm:GetParameter"],
          effect: iam.Effect.ALLOW,
          resources: ['*'],
        })
    
        const lambdaAuthorizerFunction = new lambda.Function(this, `api-lambda-authorizer-des${suffixDeveloper}`, {
          runtime: lambda.Runtime.NODEJS_14_X,
          memorySize: 128,
          timeout: cdk.Duration.seconds(5),
          handler: 'app.handler',
          code: lambda.Code.fromAsset('lambda/authorizer'),
          functionName: `api-lambda-authorizer-des${suffixDeveloper}`,
          environment: {
            SSM_USERNAME: 'DES-2023-AUTHORIZER-USERNAME',
            SSM_PASSWORD: 'DES-2023-AUTHORIZER-PASSWORD'
          }
        });
    
        lambdaAuthorizerFunction.addToRolePolicy(ssmPermission)
    
        return new apigateway.RequestAuthorizer(this, `Authorizer${suffixDeveloper}`, {
          handler: lambdaAuthorizerFunction,
          identitySources: [apigateway.IdentitySource.header('Authorization')],
          authorizerName: `Authorizer${suffixDeveloper}`,
          resultsCacheTtl: cdk.Duration.hours(1)
        });
      }
    
    // private addRouteInsert(api: apigateway.RestApi, auth: apigateway.RequestAuthorizer, suffixDeveloper: string){
    //   private addRouteInsert(api: apigateway.RestApi, suffixDeveloper: string){
    
    //     const lambdaFunction = lambda.Function.fromFunctionName(
    //       this,
    //       `InsertRowDes${suffixDeveloper}`,
    //       `InsertRowDes${suffixDeveloper}`
    //   )
    
    //     const resource_insert = api.root.addResource('insert');
    //     // resource_insert.addMethod('POST', new apigateway.LambdaIntegration(lambdaFunction), {authorizer: auth});
    //     resource_insert.addMethod('POST', new apigateway.LambdaIntegration(lambdaFunction));
    
    //     lambdaFunction.addPermission('ApiGatewayInvoke', {
    //       action: 'lambda:InvokeFunction',
    //       principal: new iam.ServicePrincipal('apigateway.amazonaws.com'),
    //       sourceArn: api.arnForExecuteApi(),
    //     });
        
    //   }
}