import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';

interface DesProcessStackProps extends cdk.StackProps {
  bucketImagesName: string,
  bucketDataName: string
}

export class DesProcessStack extends cdk.Stack {


    constructor(scope: Construct, id: string, props: DesProcessStackProps, suffixDeveloper: string = "") {
      super(scope, id, props);

      /** Cloudwatch Lambda */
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
      /** End Cloudwatch Lambda */

      /** Start SQS AND DynamoDB */

      const queue = this.createQueue(suffixDeveloper);
      const dynamoTable = this.createDynamoTable(suffixDeveloper);

      /** End SQS and DynamoDB */

      /** Start Lambda Functions */

      const lambdaRegistry = this.createLambdaRegistry(dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaVerifyToken = this.createLambdaVerifyToken(dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaSendTask = this.createLambdaSendTask(queue, dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const auth = this.createLambdaApiAuthorizer(suffixDeveloper);

      /** End Lambda Functions */

      /** Start Apigateway */
      const apiGatewayPhotos = this.createAPIGatewayPhotos(suffixDeveloper);
      const s3Integration = this.createS3Integration(props.bucketImagesName, suffixDeveloper);
      this.addS3Endpoint(apiGatewayPhotos, s3Integration, auth);

      this.addMethodApiLambda(apiGatewayPhotos, 'registry', 'POST', lambdaRegistry, auth, suffixDeveloper);
      this.addMethodApiLambda(apiGatewayPhotos, 'verify', 'POST', lambdaVerifyToken, auth, suffixDeveloper);
      this.addMethodApiLambda(apiGatewayPhotos, 'send', 'POST', lambdaSendTask, auth, suffixDeveloper);

      /** End Apigateway */

    }

    /******************************************************/
    /******************************************************/
    /*********** START APIGATEWAY FUNCTIONS ***************/
    /******************************************************/
    /******************************************************/
    
    private createAPIGatewayPhotos(suffixDeveloper: string) {

      return new apigateway.RestApi(this, `des-api-project${suffixDeveloper}`, {
        restApiName: `Api proyecto DES ${suffixDeveloper}`,
        binaryMediaTypes:["image/*"],
        endpointTypes: [apigateway.EndpointType.REGIONAL],
        // defaultCorsPreflightOptions: {
        //   allowOrigins: apigateway.Cors.ALL_ORIGINS,
        //   allowMethods: apigateway.Cors.ALL_METHODS
        // }
      });
    }
  
    private createS3Integration(bucketImageName: string, suffixDeveloper: string) {

      const executeRole = new iam.Role(this, `api-gateway-s3-assume-role${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
        roleName: `API-Gateway-S3-Integration-Role${suffixDeveloper}`,
      });
  
      executeRole.addToPolicy(
        new iam.PolicyStatement({
          actions: [
            's3:PutObject',
            "s3:ListBucket",
            "s3:DeleteObject"
          ],
          resources: [
            `arn:aws:s3:::${bucketImageName}`,
            `arn:aws:s3:::${bucketImageName}/*`
          ],
        })
      );
  
      executeRole.addToPolicy(
        new iam.PolicyStatement({
          actions: ['lambda:*'],
         resources: [`*`],
        })
      );

      return new apigateway.AwsIntegration({
        service: "s3",
        integrationHttpMethod: "PUT",
        path: `${bucketImageName}/{folder}/{key}`,
        options: {
          credentialsRole: executeRole,
          integrationResponses: [
            {
              statusCode: "200",
            },
          ],
          requestParameters: {
            "integration.request.path.folder": "method.request.path.folder",
            "integration.request.path.key": "method.request.path.key",
          }
        }
      });
    }
    
    private addS3Endpoint(apiGateway: apigateway.RestApi, s3Integration: apigateway.AwsIntegration, auth: apigateway.RequestAuthorizer){
      const resource = apiGateway.root
          .addResource("assets")
          .addResource("{folder}")
          .addResource("{key}");
      
      resource.addMethod('OPTIONS', new apigateway.MockIntegration({
        integrationResponses: [{
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Headers': "'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token'",
            'method.response.header.Access-Control-Allow-Origin': "'*'",
            'method.response.header.Access-Control-Allow-Methods': "'OPTIONS,PUT'",
          },
        }],
        passthroughBehavior: apigateway.PassthroughBehavior.NEVER,
        requestTemplates: {
          "application/json": "{ \"statusCode\": 200 }"
        }
      }), {
        methodResponses: [{
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Headers': true,
            'method.response.header.Access-Control-Allow-Origin': true,
            'method.response.header.Access-Control-Allow-Methods': true,
          },
        }]
      });

      resource.addMethod("PUT", s3Integration, {
          authorizer: auth,
          methodResponses: [
              {
                  statusCode: "200",
                  responseParameters: {
                      'method.response.header.Access-Control-Allow-Origin': true,
                      'method.response.header.Access-Control-Allow-Headers': true,
                      'method.response.header.Access-Control-Allow-Methods': true,
                  }
              },
          ],
          requestParameters: {
              "method.request.path.folder": true,
              "method.request.path.key": true,
              "method.request.header.Content-Type": true,
          }
      });
  
    }

    private createApiGatewayData(suffixDeveloper: string){
      return new apigateway.RestApi(this, `des-api-project-data${suffixDeveloper}`, {
        restApiName: `Api proyecto DES data ${suffixDeveloper}`,
      });
    }

    private addMethodApiLambda(api: apigateway.RestApi, resourceString: string, method: string, lambdaFunction: lambda.Function, auth: apigateway.RequestAuthorizer, suffixDeveloper: string){
      const resource = api.root.addResource(resourceString);

      // Add this:
      resource.addMethod('OPTIONS', new apigateway.MockIntegration({
        integrationResponses: [{
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Headers': "'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token'",
            'method.response.header.Access-Control-Allow-Origin': "'*'",
            'method.response.header.Access-Control-Allow-Methods': "'OPTIONS,POST'",
          },
        }],
        passthroughBehavior: apigateway.PassthroughBehavior.NEVER,
        requestTemplates: {
          "application/json": "{ \"statusCode\": 200 }"
        }
      }), {
        methodResponses: [{
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Headers': true,
            'method.response.header.Access-Control-Allow-Origin': true,
            'method.response.header.Access-Control-Allow-Methods': true,
          },
        }]
      });
      
      const lambdaIntegration = new apigateway.LambdaIntegration(lambdaFunction, {
        proxy: true,
      });
      
      resource.addMethod(method, lambdaIntegration, {authorizer: auth});

    }

    /******************************************************/
    /******************************************************/
    /*********** START SQS FUNCTIONS **********************/
    /******************************************************/
    /******************************************************/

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

    /******************************************************/
    /******************************************************/
    /*********** START DYNAMODB FUNCTIONS *****************/
    /******************************************************/
    /******************************************************/

    private createDynamoTable(suffixDeveloper: string){

      return new dynamodb.Table(this, `table-des${suffixDeveloper}`, {
        tableName: `table-des${suffixDeveloper}`,
        partitionKey: { name: 'rowid', type: dynamodb.AttributeType.STRING },
        billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
        removalPolicy: cdk.RemovalPolicy.DESTROY
      });

    }

    /******************************************************/
    /******************************************************/
    /*********** START LAMBDA FUNCTIONS *******************/
    /******************************************************/
    /******************************************************/

    private createLambdaRegistry(table: dynamodb.Table, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){

      // const lambdaRegistryRole = new iam.Role(this, `lambda-role-registry-des-handler${suffixDeveloper}`, {
      //   assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      //   roleName: `lambda-role-registry-des${suffixDeveloper}`,
      //   description: 'Rol para función lambda que ingresa registros en sqs y dynamodb.',
      // });


      const lambdaRegistryRole = new iam.Role(this, `lambda-role-registry-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-registry-des${suffixDeveloper}`,
        description: 'Rol para función lambda que registra usuarios en DynamoDB.',
        inlinePolicies: {
          'AllowAssumeRoleAndSESSendEmailAndDynamoDB': new iam.PolicyDocument({
            statements: [
              new iam.PolicyStatement({
                sid: 'AllowAssumeRole',
                effect: iam.Effect.ALLOW,
                actions: ['sts:AssumeRole'],
                resources: ['arn:aws:iam::059778066315:role/rol-des']
              }),
              new iam.PolicyStatement({
                sid: 'AllowSESSendEmail',
                effect: iam.Effect.ALLOW,
                actions: ['ses:SendEmail'],
                resources: ['*']
              }),
              new iam.PolicyStatement({
                sid: 'AllowDynamoDBActions',
                effect: iam.Effect.ALLOW,
                actions: ['dynamodb:PutItem', 'dynamodb:Query', 'dynamodb:Scan', 'dynamodb:GetItem', 'dynamodb:BatchGetItem'],
                resources: [`${table.tableArn}`, `${table.tableArn}/*`]
              })
            ]
          })
        }
      });
  
      // const dynamo_put_item_policy = new iam.PolicyStatement({
      //   effect: iam.Effect.ALLOW,
      //   actions:[
      //     'dynamodb:PutItem','dynamodb:Query', 'dynamodb:Scan', 'dynamodb:GetItem', 'dynamodb:BatchGetItem'
      //   ],
      //   resources:[
      //       `${table.tableArn}`,
      //       `${table.tableArn}/*`
      //   ]
      // });
  
      // lambdaRegistryRole.addToPolicy(dynamo_put_item_policy);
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
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });

    }

    private createLambdaVerifyToken(table: dynamodb.Table, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){

      const lambdaVerifyTokenRole = new iam.Role(this, `lambda-role-verify-token-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-verify-token-des${suffixDeveloper}`,
        description: 'Rol para función lambda que verifica token de usuario en dynamodb.',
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
  
      lambdaVerifyTokenRole.addToPolicy(dynamo_put_item_policy);
      lambdaVerifyTokenRole.addToPolicy(cloudwatch);
  
  
      return new lambda.Function(this, `VerifyTokenDesHandler${suffixDeveloper}`, {
        functionName: `VerifyTokenDes${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_9,
        code: lambda.Code.fromAsset('lambda/api-process'),
        handler: 'verify_token.lambda_handler',
        role: lambdaVerifyTokenRole,
        timeout: cdk.Duration.seconds(20),
        environment:{
          "TABLE_NAME": table.tableName
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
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
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });

    }

    private createLambdaApiAuthorizer(suffixDeveloper: string){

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
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });
  
      lambdaAuthorizerFunction.addToRolePolicy(ssmPermission)
  
      return new apigateway.RequestAuthorizer(this, `Authorizer${suffixDeveloper}`, {
        handler: lambdaAuthorizerFunction,
        identitySources: [apigateway.IdentitySource.header('Authorization')],
        authorizerName: `Authorizer${suffixDeveloper}`,
        resultsCacheTtl: cdk.Duration.hours(1)
      });
      
    }
}