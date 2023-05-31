import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as apigatewayv2 from 'aws-cdk-lib/aws-apigatewayv2';
import * as sfn from 'aws-cdk-lib/aws-stepfunctions';
import * as tasks from 'aws-cdk-lib/aws-stepfunctions-tasks';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';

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
      const connectionsTable = this.createDynamoTableConnections(suffixDeveloper);
      

      /** End SQS and DynamoDB */

      /** Start Lambda Functions */

      const lambdaRegistry = this.createLambdaRegistry(dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaVerifyToken = this.createLambdaVerifyToken(dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaUpdateRow = this.createLambdaUpdateRow(dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaSendTask = this.createLambdaSendTask(queue, dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const auth = this.createLambdaApiAuthorizer(suffixDeveloper);
      const lambdaProcessRekognition = this.createLambdaRekognitionProcess(props, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaProcessData = this.createLambdaDataProcess(props, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaConnectionsWs = this.createLambdaForConnectionWS(connectionsTable, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaDeleteConnections = this.createLambdaForDeleteconnections(connectionsTable, cloudwatch_create_log_groups, suffixDeveloper)
      
      
      
      
      /** End Lambda Functions */
      
      /** Start Step Function */
      const stateMachine = this.stateMachineDes(suffixDeveloper, lambdaProcessRekognition, lambdaProcessData, lambdaUpdateRow);
      /** End Step Function */
      
      /** Start Lambda with SQS Trigger */
      this.createLambdaExecutionSF(stateMachine, queue, cloudwatch_create_log_groups, suffixDeveloper);
      /** End Lambda with SQS Trigger */
      
      /** Start Apigateway Rest */
      
      const apiGatewayPhotos = this.createAPIGatewayPhotos(suffixDeveloper);
      const s3Integration = this.createS3Integration(props.bucketImagesName, suffixDeveloper);
      this.addS3Endpoint(apiGatewayPhotos, s3Integration, auth);
      
      this.addMethodApiLambda(apiGatewayPhotos, 'registry', 'POST', lambdaRegistry, auth, suffixDeveloper);
      this.addMethodApiLambda(apiGatewayPhotos, 'verify', 'POST', lambdaVerifyToken, auth, suffixDeveloper);
      this.addMethodApiLambda(apiGatewayPhotos, 'send', 'POST', lambdaSendTask, auth, suffixDeveloper);
      
      /** End Apigateway Rest */
      
      
      /** Start Apigateway Websocket */
      
      
      const WebSocketApi = this.createWebSocketApi(suffixDeveloper);
      
      const LambdaForStatus =  this.createLambdaForGetStatus (connectionsTable, dynamoTable, cloudwatch_create_log_groups, suffixDeveloper,WebSocketApi);

      const roleToinvokeLambdaWs = this.createPermissonToInvokeLambda(LambdaForStatus, lambdaConnectionsWs, lambdaDeleteConnections, suffixDeveloper);

      const connectedIntegration = this.lambdaIntegrationWebSocket(WebSocketApi, lambdaConnectionsWs, suffixDeveloper, roleToinvokeLambdaWs,'connectedIntegracion');

      const defaultIntegration = this.lambdaIntegrationWebSocket(WebSocketApi, LambdaForStatus, suffixDeveloper, roleToinvokeLambdaWs, 'defaultIntegracion');

      const disconnectIntegration = this.lambdaIntegrationWebSocket(WebSocketApi, lambdaDeleteConnections, suffixDeveloper, roleToinvokeLambdaWs, 'disconnectIntegracion');



      const deployment = this.createDeploymentForWebSocket(WebSocketApi, suffixDeveloper);

      //Routes websocket

      const connectRoute = this.createRouteToConnect(WebSocketApi, connectedIntegration, suffixDeveloper);

      const defaultRoute = this.createRouteToDefault(WebSocketApi, defaultIntegration, suffixDeveloper);

      const disconnectRoute = this.createRouteToDisconnect(WebSocketApi, disconnectIntegration, suffixDeveloper)

      deployment.node.addDependency(connectRoute);
      deployment.node.addDependency(disconnectRoute);
      deployment.node.addDependency(defaultRoute);

      this.createStageInWebSocketApi(WebSocketApi, deployment, suffixDeveloper);

      /** End Apigateway Websocket */

      cdk.Tags.of(this).add("Project", "Digital Enterprise Show 2023");
      cdk.Tags.of(this).add("suffixDeveloper", suffixDeveloper);

      LambdaForStatus.addEventSource(new lambdaEventSources.DynamoEventSource(dynamoTable, {
        startingPosition: lambda.StartingPosition.TRIM_HORIZON,
        batchSize: 1,
      }));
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

    private createWebSocketApi(suffixDeveloper: string){
      return new apigatewayv2.CfnApi(this, `WebSocketApiV1${suffixDeveloper}`, {
        name:`WebSocketApiV1${suffixDeveloper}`,
        protocolType: `WEBSOCKET`,
        routeSelectionExpression: '$request.body.action',
        });
    }

    private lambdaIntegrationWebSocket( websocketApi: any, websocketHandler: lambda.IFunction, suffixDeveloper: string,  role: iam.Role, name:string){
      return  new apigatewayv2.CfnIntegration(this, `${name}${suffixDeveloper}`, {
        apiId: websocketApi.ref,
        integrationType: 'AWS_PROXY',
        integrationUri: `arn:${cdk.Aws.PARTITION}:apigateway:${cdk.Aws.REGION}:lambda:path/2015-03-31/functions/${websocketHandler.functionArn}/invocations`,
        credentialsArn: role.roleArn,
        });
    }



    private createDeploymentForWebSocket(websocketApi: any, suffixDeveloper: string){
      return new apigatewayv2.CfnDeployment(this, `Deployment${suffixDeveloper}`, {
        apiId: websocketApi.ref,
        });
    }

    private createRouteToConnect(websocketApi: any , websocketIntegration: any, suffixDeveloper: string){
      return new apigatewayv2.CfnRoute(this, `ConnectRoute${suffixDeveloper}`, {
        apiId: websocketApi.ref,
        routeKey: "$connect",
        target: `integrations/${websocketIntegration.ref}`,
        });
    }

    private createRouteToDisconnect(websocketApi: any , websocketIntegration: any, suffixDeveloper: string){
      return new apigatewayv2.CfnRoute(this, `DisconnectRoute${suffixDeveloper}`, {
        apiId: websocketApi.ref,
        routeKey: "$disconnect",
        target: `integrations/${websocketIntegration.ref}`,
        });
    }




    private createRouteToDefault(websocketApi: any , websocketIntegration: any, suffixDeveloper: string){
     return  new apigatewayv2.CfnRoute(this, `DefaultRoute${suffixDeveloper}`, {
        apiId: websocketApi.ref,
        routeKey: 'DEFAULT',
        target: `integrations/${websocketIntegration.ref}`,
        });
    }


    private createStageInWebSocketApi(websocketApi: any , deployment: any, suffixDeveloper: string){
      return new apigatewayv2.CfnStage(this, `WebSocketStage${suffixDeveloper}`, {
         apiId: websocketApi.ref,
         deploymentId: deployment.ref,
         stageName: 'dev',
         autoDeploy: true,
         });
     }

  private createPermissonToInvokeLambda(connected: lambda.IFunction,  broadcast: lambda.IFunction, disconnected: lambda.IFunction, suffixDeveloper: string,) {

    const role = new iam.Role(this, `apigateway-role-ws-invoke-lambda${suffixDeveloper}`, {
      assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
      roleName: `apigateway-role-ws-invoke-lambda${suffixDeveloper}`,
      description: 'Rol para función que el websocket pueda invocar las lambdas.'
    })

    role.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['lambda:InvokeFunction'],
        resources: [
          connected.functionArn,
          disconnected.functionArn,
          broadcast.functionArn
        ]
      }))

    return role;

  };

     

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
        removalPolicy: cdk.RemovalPolicy.DESTROY,
        stream: dynamodb.StreamViewType.OLD_IMAGE
      });


    } 


    private createDynamoTableConnections(suffixDeveloper: string){
      return new dynamodb.Table(this, `table-des-ws-connections${suffixDeveloper}`, {
        tableName: `table-des-ws-connections${suffixDeveloper}`,
        partitionKey: { name: 'connectionId', type: dynamodb.AttributeType.STRING },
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

    private createLambdaUpdateRow(table: dynamodb.Table, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){

      const lambdaUpdateRowRole = new iam.Role(this, `lambda-role-update-row-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-update-row-des${suffixDeveloper}`,
        description: 'Rol para función lambda que actualiza el registro en dynamodb.',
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
  
      lambdaUpdateRowRole.addToPolicy(dynamo_put_item_policy);
      lambdaUpdateRowRole.addToPolicy(cloudwatch);
  
  
      return new lambda.Function(this, `UpdateRowDesHandler${suffixDeveloper}`, {
        functionName: `UpdateRowDes${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_9,
        code: lambda.Code.fromAsset('lambda/api-process'),
        handler: 'update_row.lambda_handler',
        role: lambdaUpdateRowRole,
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
    private  createLambdaForConnectionWS(table: dynamodb.Table, cloudwatch: iam.PolicyStatement, suffixDeveloper: string) {

      const lambdaConnectionsWsRole = new iam.Role(this, `lambda-role-ws-connections-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-ws-connections-des-handler${suffixDeveloper}`,
        description: 'Rol para función lambda que crea un nuevo item con la connection del websocket.',
      });

      const dynamo_put_item_policy = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions:[
          'dynamodb:PutItem'
        ],
        resources:[
            `${table.tableArn}`,
            `${table.tableArn}/*`
        ]
      });

      lambdaConnectionsWsRole.addToPolicy(dynamo_put_item_policy);
      lambdaConnectionsWsRole.addToPolicy(cloudwatch);

      return new lambda.Function(this, `ConnectionsWsLambda${suffixDeveloper}`, {
        functionName: `ConnectionsWsLambda${suffixDeveloper}`,
        runtime: lambda.Runtime.NODEJS_14_X, 
        code: lambda.Code.fromAsset('lambda/web-socket/connected'),
        handler: 'wsConnections.handler',
        role: lambdaConnectionsWsRole,
        environment:{
          "TABLE_NAME": table.tableName,
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });
      
    }

    private createLambdaForDeleteconnections(table: dynamodb.Table, cloudwatch: iam.PolicyStatement, suffixDeveloper: string) {

      const lambdaDisconnectionsWsRole = new iam.Role(this, `lambda-role-ws-disconnect-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-ws-disconnect-des-handler${suffixDeveloper}`,
        description: 'Rol para función lambda que elimina un item con la connection del websocket.',
      });

      const dynamo_delete_item_policy = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions:[
          "dynamodb:DeleteItem"
        ],
        resources:[
            `${table.tableArn}`,
            `${table.tableArn}/*`
        ]
      });

      lambdaDisconnectionsWsRole.addToPolicy(dynamo_delete_item_policy);
      lambdaDisconnectionsWsRole.addToPolicy(cloudwatch);

      return new lambda.Function(this, `DisconnectionsWsLambda${suffixDeveloper}`, {
        functionName: `DisconnectionsWsLambda${suffixDeveloper}`,
        runtime: lambda.Runtime.NODEJS_14_X, 
        code: lambda.Code.fromAsset('lambda/web-socket/disconnected'),
        handler: 'disconnectedLambda.handler',
        role: lambdaDisconnectionsWsRole,
        environment:{
          "TABLE_NAME": table.tableName,
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });
      
    }

    private createLambdaRekognitionProcess(props: DesProcessStackProps, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){
      /* 
        //////////////////////////////////////
        Star Lambda Process Image Rekognition 
        /////////////////////////////////////
      */
  
        const lambdaImageProcessRekognitionRole = new iam.Role(this, `lambda-role-process-rekognition-des-handler${suffixDeveloper}`, {
          assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
          roleName: `lambda-role-process-rekognition-des${suffixDeveloper}`,
          description: 'Rol para función lambda para inicializar la deteccion de rostros con rekognition',
          managedPolicies:[
            iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonRekognitionReadOnlyAccess'),
            iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonS3ReadOnlyAccess')
          ]
        });
    
        const rekognition_process_image_policy = new iam.PolicyStatement({
          effect: iam.Effect.ALLOW,
          actions: [
              "rekognition:DetectFaces",
              "s3:Get",
              "s3-object-lambda:Get*",
              "s3-object-lambda:List*",
          ],
          resources: [
            `arn:aws:s3:::${props.bucketImagesName}`,
          ]
        });
    
        lambdaImageProcessRekognitionRole.addToPolicy(rekognition_process_image_policy);
        lambdaImageProcessRekognitionRole.addToPolicy(cloudwatch);
    
        return new lambda.Function(this, `ProcessRekognitionDesHandler${suffixDeveloper}`, {
          functionName: `ProcessRekognitionDes${suffixDeveloper}`,
          runtime: lambda.Runtime.NODEJS_18_X,    // execution environment
          code: lambda.Code.fromAsset('lambda/rekognition'),  // code loaded from "lambda" directory
          handler: 'process-image-rekognition.handler',         // file is "upload-image", function is "handler"
          role: lambdaImageProcessRekognitionRole,
          environment: {
            BUCKET_IMAGES_NAME: props.bucketImagesName
          }
        });
    
        /*
          ////////////////////////////////// 
          End Lambda Process Image Rekognition 
          /////////////////////////////////
        */
  
    }
    
    private createLambdaDataProcess(props: DesProcessStackProps, cloudwatch: iam.PolicyStatement, suffixDeveloper: string) {
      /* Star Lambda Process Data */
  
      // // The objetive for this lambda is process data result 
      // // of process picture with Rekognition and save in format parquet
      // // onto S3 Bucket with a Glue Data Catalog

      /** Layers **/
      //This layer contains the AWS Wrangler library for Python 3.9
      const awswrangle_layer = lambda.LayerVersion.fromLayerVersionArn(
        this,
        `awsdatawrangler${suffixDeveloper}`,
        "arn:aws:lambda:eu-west-1:336392948345:layer:AWSDataWrangler-Python39:5"
      );
    /** End Layers **/
  
      const lambdaProcessDataRole = new iam.Role(this, `lambda-role-process-data-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-process-data-des${suffixDeveloper}`,
        description: 'Rol para función lambda que es utilizada para backend',
      });
  
      const s3_inline_policy_data_put = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "s3:ListBucket",
            "s3:PutObject",
            "s3:DeleteObject"
        ],
        resources: [
          `arn:aws:s3:::${props.bucketDataName}`,
          `arn:aws:s3:::${props.bucketDataName}/*`
        ]
      });
  
      const glue_inline_policy_data_put = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "glue:GetTable",
            "glue:CreateTable",
            "glue:BatchCreatePartition"
        ],
        resources: [
          `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:catalog`,
          `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:database/des`,
          `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:database/des/*`
        ]
      });
  
      lambdaProcessDataRole.addToPolicy(s3_inline_policy_data_put);
      lambdaProcessDataRole.addToPolicy(glue_inline_policy_data_put);
      lambdaProcessDataRole.addToPolicy(cloudwatch);
  
  
      return new lambda.Function(this, `ProcessDataDesHandler${suffixDeveloper}`, {
        functionName: `ProcessDataDes${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_9,
        code: lambda.Code.fromAsset('lambda/data'),
        handler: 'lambda_function.lambda_handler',
        role: lambdaProcessDataRole,
        layers:[awswrangle_layer],
        memorySize: 256,
        timeout: cdk.Duration.minutes(1),
        environment:{
          "GLUE_DATABASE": "des",
          "GLUE_TABLE": "test_data",
          "DESTINATION_BUCKET": props.bucketDataName,
          "DESTINATION_PREFIX": "test_data"
        }
      });
      /* End Lambda Process Data */
  
    }

    private createLambdaExecutionSF(stepFunction: sfn.StateMachine, queue: sqs.Queue, cloudwatch: iam.PolicyStatement, suffixDeveloper: string) {
      /* Star Lambda Execute Step Function */
  
      // The objetive for this lambda is execute the 
      // step function for the orquestation
  
      const lambdaExecutionSFRole = new iam.Role(this, `lambda-role-execution-sf-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-execution-sf-des${suffixDeveloper}`,
        description: 'Rol para función lambda que ejecuta step function',
      });
  
      const state_machine_execution_policy = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          "states:StartExecution",
          "states:StartSyncExecution"
        ],
        resources: [
          `${stepFunction.stateMachineArn}`
        ]
      });

      const sqs_policy = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          "sqs:*"
        ],
        resources: [
          `${queue.queueArn}`
        ]
      });
  
  
      lambdaExecutionSFRole.addToPolicy(state_machine_execution_policy);
      lambdaExecutionSFRole.addToPolicy(sqs_policy)
      lambdaExecutionSFRole.addToPolicy(cloudwatch);
  
  
      const lambdaExecute =  new lambda.Function(this, `StepFunctionExecutionDesHandler${suffixDeveloper}`, {
        functionName: `StepFunctionExecutionDes${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_9,
        code: lambda.Code.fromAsset('lambda/stepfunction'),
        handler: 'execution.lambda_handler',
        role: lambdaExecutionSFRole,
        timeout: cdk.Duration.seconds(10),
        environment:{
          "ARN_STEP_FUNCTION": stepFunction.stateMachineArn
        }
      });


      lambdaExecute.addEventSource(new lambdaEventSources.SqsEventSource(queue, {
        batchSize: 1  // Evita que se reintenten los mensajes en caso de error
      }));
  
      /* End Lambda Execute Step Function */
  
      
    }

    private createLambdaForGetStatus(tableConnections:  dynamodb.Table, tableStatus: dynamodb.Table, cloudwatch: iam.PolicyStatement, suffixDeveloper: string, websocketApi: apigatewayv2.CfnApi){

      const lambdaGetStatusRol = new iam.Role(this, `lambda-role-get-status-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-get-status-des${suffixDeveloper}`,
        description: 'Rol para función lambda que busca el status de los usuarios en DynamoDB.',
      });
  
      const dynamo_put_item_policy = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions:[
          'dynamodb:Scan',
          "execute-api:Invoke",
          "execute-api:ManageConnections"
        ],
        resources: [
          `${tableConnections.tableArn}`,
          `${tableConnections.tableArn}/*`,
          `${tableStatus.tableArn}`,
          `${tableStatus.tableArn}/*`,
          'arn:aws:dynamodb:eu-west-1:575492523783:table/table-des',
          'arn:aws:dynamodb:eu-west-1:575492523783:table/table-des/*',
          "arn:aws:execute-api:*:*:*"
        ]
      });

     lambdaGetStatusRol.addToPolicy(dynamo_put_item_policy);
     lambdaGetStatusRol.addToPolicy(cloudwatch);

      return  new lambda.Function(this, `getStatusLambda${suffixDeveloper}`, {
        functionName: `getStatusLambda${suffixDeveloper}`,
        runtime: lambda.Runtime.NODEJS_14_X, 
        code: lambda.Code.fromAsset('lambda/web-socket/default'),
        handler: 'getStatusLambda.handler',
        role: lambdaGetStatusRol,
        environment:{
          "ENDPOINT": `https://${websocketApi.ref}.execute-api.${cdk.Aws.REGION}.amazonaws.com/dev`,
          "TABLE_STATUS": tableStatus.tableName,
          "TABLE_CONNECTIONS": tableConnections.tableName
        }
      });     
    }

    /******************************************************/
    /******************************************************/
    /*********** START STATE MACHINE *******************/
    /******************************************************/
    /******************************************************/

    private stateMachineDes(suffixDeveloper: string, lambdaProcessRekognition: lambda.Function, lambdaProcessData: lambda.Function, lambdaUpdateRow: lambda.Function) {
      const stateMachineRole = new iam.Role(this, `state-machine-role-des-handler${suffixDeveloper}`, {
          assumedBy: new iam.ServicePrincipal('states.amazonaws.com'),
          roleName: `statemachine-role-des-handler${suffixDeveloper}`,
          managedPolicies: [
              iam.ManagedPolicy.fromAwsManagedPolicyName('AWSLambda_FullAccess')
          ]
      });

      const passProcessImage1= new sfn.Pass(this, `Agregar datos a actualizar paso 1${suffixDeveloper}`, {
      result: sfn.Result.fromObject({
          process_id: 1,
          process_description: "Procesando en AWS Rekognition"
        }),
        resultPath: '$.change',
      });

      const updateProcessImage2 = new tasks.LambdaInvoke(this, `Actualizar registro a id 1${suffixDeveloper}`, {
        lambdaFunction: lambdaUpdateRow,
        inputPath: "$",
        outputPath: "$",
        resultPath: "$",
      })
  
      const waitProcessImage3 = new tasks.LambdaInvoke(this,`Procesando imagen${suffixDeveloper}`, {
        lambdaFunction: lambdaProcessRekognition,
        inputPath: "$.Payload",
        outputPath: "$",
        resultPath: "$",   
      });
  
      const waitProcessData4 = new tasks.LambdaInvoke(this,`Procesando datos${suffixDeveloper}`, {
        lambdaFunction: lambdaProcessData,
        inputPath: "$",
        outputPath: "$",
        resultPath: "$",   
      });
  
      const waitConvertImage5 = new sfn.Wait(this, `Convirtiendo imagen${suffixDeveloper}`, {
        time: sfn.WaitTime.duration(cdk.Duration.minutes(1))
      });

      const waitSendCartoon6 = new sfn.Wait(this, `Enviando cartoon${suffixDeveloper}`, {
        time: sfn.WaitTime.duration(cdk.Duration.minutes(1))
      });
      
  
      return new sfn.StateMachine(this, `state-machine-des${suffixDeveloper}`, {
        stateMachineType: sfn.StateMachineType.STANDARD,
        stateMachineName: `state-machine-des${suffixDeveloper}`,
        role: stateMachineRole,
        definition: passProcessImage1
        .next(updateProcessImage2)
        .next(waitProcessImage3)
        .next(waitProcessData4)
        .next(waitConvertImage5)
        .next(waitSendCartoon6)
      });  
    }

}