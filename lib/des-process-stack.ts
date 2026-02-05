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
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cloudwatchActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as sns_subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { StorageConstruct } from './constructs/StorageConstruct';

interface DesProcessStackProps extends cdk.StackProps {
  bucketImagesName: string,
  bucketImagesPublicName: string,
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

      /** Start ARN de SES */
      const arn_role_ses = ssm.StringParameter.valueForStringParameter(this, 'DES-2023-ROLE-SES'); 
      /** End ARN de SES */

      /** Start SQS AND DynamoDB */

      const queue = this.createQueue(suffixDeveloper);
      
      const storage = new StorageConstruct(this, 'Storage', { suffixDeveloper });
      const dynamoTable = storage.tableDes;
      const connectionsTable = storage.tableConnections;
      

      /** End SQS and DynamoDB */

      /** Start Lambda Functions */

      const lambdaRegistry = this.createLambdaRegistry(dynamoTable, cloudwatch_create_log_groups, arn_role_ses, suffixDeveloper);
      const lambdaVerifyToken = this.createLambdaVerifyToken(dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaUpdateRow = this.createLambdaUpdateRow(dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaSendTask = this.createLambdaSendTask(props, queue, dynamoTable, cloudwatch_create_log_groups, suffixDeveloper);
      // const auth = this.createLambdaApiAuthorizer(suffixDeveloper);
      const lambdaProcessRekognition = this.createLambdaRekognitionProcess(props, cloudwatch_create_log_groups, suffixDeveloper);
      const lambdaProcessData = this.createLambdaDataProcess(props, cloudwatch_create_log_groups, suffixDeveloper);
      const LambdaIABedrock = this.createLambdaIABedrock(props, cloudwatch_create_log_groups, suffixDeveloper);
      const LambdaIABedrockContingencyPlan = this.createLambdaIABedrockContingencyPlan(props, cloudwatch_create_log_groups, suffixDeveloper);
      //const LambdaIA1 = this.createLambdaIA1(cloudwatch_create_log_groups, suffixDeveloper);
      //const LambdaIA2 = this.createLambdaIA2(props, cloudwatch_create_log_groups, suffixDeveloper);
      //const LambdaIA3 = this.createLambdaIA3(cloudwatch_create_log_groups, suffixDeveloper);
      //const LambdaIA4 = this.createLambdaIA4(cloudwatch_create_log_groups, suffixDeveloper);
      const LambdaSavePhoto = this.createLambdaSavePhoto(props, cloudwatch_create_log_groups, arn_role_ses, suffixDeveloper);
      const LambdaErrorPhoto = this.createLambdaErrorPhoto(dynamoTable, cloudwatch_create_log_groups, arn_role_ses, suffixDeveloper)
      
      
      /** End Lambda Functions */
      
      /** Start Apigateway Rest */
      
      const apiGatewayPhotos = this.createAPIGatewayPhotos(suffixDeveloper);
      const s3Integration = this.createS3Integration(props.bucketImagesName, suffixDeveloper);
      this.addS3Endpoint(apiGatewayPhotos, s3Integration);
      
      // this.addMethodApiLambda(apiGatewayPhotos, 'registry', 'POST', lambdaRegistry, auth, suffixDeveloper);
      // this.addMethodApiLambda(apiGatewayPhotos, 'verify', 'POST', lambdaVerifyToken, auth, suffixDeveloper);
      this.addMethodApiLambda(apiGatewayPhotos, 'send', 'POST', lambdaSendTask,  suffixDeveloper);
      
      /** End Apigateway Rest */
      
      
      /** Start Apigateway Websocket */
      
      
      const WebSocketApi = this.createWebSocketApi(suffixDeveloper);
      
      const LambdaForStatus =  this.createLambdaForGetStatus (connectionsTable, dynamoTable, cloudwatch_create_log_groups, suffixDeveloper,WebSocketApi);
      const lambdaConnectionsWs = this.createLambdaForConnectionWS(connectionsTable, cloudwatch_create_log_groups, LambdaForStatus, suffixDeveloper);
      const lambdaDeleteConnections = this.createLambdaForDeleteconnections(connectionsTable, cloudwatch_create_log_groups, suffixDeveloper)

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

      // cdk.Tags.of(this).add("Project", "Digital Enterprise Show 2023");
      // cdk.Tags.of(this).add("suffixDeveloper", suffixDeveloper);

      /** Start Step Function */
      const stateMachine = this.stateMachineDes(suffixDeveloper, lambdaProcessRekognition, lambdaProcessData, lambdaUpdateRow, LambdaIABedrock, LambdaIABedrockContingencyPlan, LambdaSavePhoto, LambdaErrorPhoto, LambdaForStatus);
      /** End Step Function */
      
      /** Start Lambda with SQS Trigger */
      const LambdaExecutionSF = this.createLambdaExecutionSF(stateMachine, queue, cloudwatch_create_log_groups, suffixDeveloper);
      /** End Lambda with SQS Trigger */

      /** Star SNS */
      //const snsSuccess = this.createSuccessSNS(LambdaExecutionSF, suffixDeveloper);
      const snsFail = this.createFailSNS(LambdaExecutionSF, suffixDeveloper);
      /** End SNS */

      /** Star CloudWatch Alarms */
      //this.createSuccessMetric(stateMachine, snsSuccess, suffixDeveloper);
      this.createFailMetric(stateMachine, snsFail, suffixDeveloper);
      /** End CloudWatch Alarms */

      LambdaForStatus.addEventSource(new lambdaEventSources.DynamoEventSource(dynamoTable, {
        startingPosition: lambda.StartingPosition.TRIM_HORIZON,
        batchSize: 1,
      }));

      /** Star EventBridge */
      this.createEventBridgeSf(LambdaExecutionSF, suffixDeveloper);
      this.createEventBridgeSocket(LambdaForStatus, suffixDeveloper);
      /** End EventBridge */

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
        // endpointTypes: [apigateway.EndpointType.REGIONAL]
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
    
    private addS3Endpoint(apiGateway: apigateway.RestApi, s3Integration: apigateway.AwsIntegration){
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
      }), 
      {
        methodResponses: [{
          statusCode: '200',
          responseParameters: {
            'method.response.header.Access-Control-Allow-Headers': true,
            'method.response.header.Access-Control-Allow-Origin': true,
            'method.response.header.Access-Control-Allow-Methods': true,
          },
        }]
      }
    );

      resource.addMethod("PUT", s3Integration, {
          // authorizer: auth,
          methodResponses: [
              {
                  statusCode: "200",
                  responseParameters: {
                      'method.response.header.Access-Control-Allow-Origin': true,
                      // 'method.response.header.Access-Control-Allow-Headers': true,
                      // 'method.response.header.Access-Control-Allow-Methods': true,
                  }
              },
          ],
          requestParameters: {
              "method.request.path.folder": true,
              "method.request.path.key": true,
              "method.request.header.Content-Type": true,
          }
      });
      // resource.addCorsPreflight({
      //   allowOrigins: apigateway.Cors.ALL_ORIGINS,
      //   allowHeaders: apigateway.Cors.DEFAULT_HEADERS,
      //   allowMethods: apigateway.Cors.ALL_METHODS
      // })
    }

    private addMethodApiLambda(api: apigateway.RestApi, resourceString: string, method: string, lambdaFunction: lambda.Function,  suffixDeveloper: string){
      const resource = api.root.addResource(resourceString);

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
      
      resource.addMethod(method, lambdaIntegration, 
        // {authorizer: auth}
      );

      // resource.addCorsPreflight({
      //   allowOrigins: apigateway.Cors.ALL_ORIGINS,
      //   allowHeaders: apigateway.Cors.DEFAULT_HEADERS,
      //   allowMethods: apigateway.Cors.ALL_METHODS
      // })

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

    private createLambdaRegistry(table: dynamodb.Table, cloudwatch: iam.PolicyStatement, arn_role_ses: string, suffixDeveloper: string){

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
                resources: [arn_role_ses]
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

      const ssmPermission = new iam.PolicyStatement({
        actions: [
          "ssm:GetParameter", 
          "ssm:GetParameters"
        ],
        effect: iam.Effect.ALLOW,
        resources: ['*'],
      });

      lambdaRegistryRole.addToPolicy(cloudwatch);
      lambdaRegistryRole.addToPolicy(ssmPermission);
  
  
      return new lambda.Function(this, `RegistryDesHandler${suffixDeveloper}`, {
        functionName: `RegistryDes${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_9,
        code: lambda.Code.fromAsset('lambda/api-process'),
        handler: 'registry.lambda_handler',
        role: lambdaRegistryRole,
        timeout: cdk.Duration.seconds(20),
        environment:{
          "TABLE_NAME": table.tableName,
          "ROLE_SES": "DES-2023-ROLE-SES"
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

    private createLambdaSendTask(props: DesProcessStackProps, queue: sqs.Queue, table: dynamodb.Table, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){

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

      const ssmPermission = new iam.PolicyStatement({
        actions: [
          "ssm:GetParameter", 
          "ssm:GetParameters"
        ],
        effect: iam.Effect.ALLOW,
        resources: ['*'],
      });

      const s3_inline_policy_data_put = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "s3:*"
        ],
        resources: [
          `arn:aws:s3:::${props.bucketImagesName}`,
          `arn:aws:s3:::${props.bucketImagesName}/*`,
          `arn:aws:s3:::${props.bucketImagesPublicName}`,
          `arn:aws:s3:::${props.bucketImagesPublicName}/*`
        ]
      });
  
      lambdaSendTaskRole.addToPolicy(dynamo_put_item_policy);
      lambdaSendTaskRole.addToPolicy(sqs_put_item_policy);
      lambdaSendTaskRole.addToPolicy(ssmPermission);
      lambdaSendTaskRole.addToPolicy(s3_inline_policy_data_put);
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
        runtime: lambda.Runtime.NODEJS_18_X,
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

    private  createLambdaForConnectionWS(table: dynamodb.Table, cloudwatch: iam.PolicyStatement, LambdaForStatus: lambda.Function , suffixDeveloper: string) {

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

      const lambda_policy = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions:[
          'lambda:*'
        ],
        resources:[
            `${LambdaForStatus.functionArn}`
        ]
      });

      lambdaConnectionsWsRole.addToPolicy(dynamo_put_item_policy);
      lambdaConnectionsWsRole.addToPolicy(lambda_policy);
      lambdaConnectionsWsRole.addToPolicy(cloudwatch);

      return new lambda.Function(this, `ConnectionsWsLambda${suffixDeveloper}`, {
        functionName: `ConnectionsWsLambda${suffixDeveloper}`,
        runtime: lambda.Runtime.NODEJS_18_X, 
        code: lambda.Code.fromAsset('lambda/web-socket/connected'),
        handler: 'wsConnections.handler',
        role: lambdaConnectionsWsRole,
        environment:{
          "TABLE_NAME": table.tableName,
          "ARN_LAMBDA": LambdaForStatus.functionArn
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
        runtime: lambda.Runtime.NODEJS_18_X, 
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
              "s3:ListBucket",
              "s3:PutObject",
              "s3:GetObject",
              "s3-object-lambda:Get*",
              "s3-object-lambda:List*",
              "s3-object-lambda:List*",
              "ssm:GetParameter", 
              "ssm:GetParameters"
          ],
          resources: [
            `arn:aws:s3:::${props.bucketImagesName}`,
            `arn:aws:s3:::${props.bucketImagesName}/*`,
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

      const ssmPermission = new iam.PolicyStatement({
        actions: [
          "ssm:GetParameter", 
          "ssm:GetParameters"
        ],
        effect: iam.Effect.ALLOW,
        resources: ['*'],
      })
  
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
          `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:database/des/*`,
          `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:table/des`,
          `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:table/des/*`
        ]
      });
  
      lambdaProcessDataRole.addToPolicy(s3_inline_policy_data_put);
      lambdaProcessDataRole.addToPolicy(glue_inline_policy_data_put);
      lambdaProcessDataRole.addToPolicy(cloudwatch);
      lambdaProcessDataRole.addToPolicy(ssmPermission);
  
  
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
          "GLUE_TABLE": `data_des${suffixDeveloper.replace('-','_')}`,
          "DESTINATION_BUCKET": props.bucketDataName,
          "DESTINATION_PREFIX": `data_des${suffixDeveloper.replace('-','_')}`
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
          "states:*"
          // "states:StartExecution",
          // "states:StartSyncExecution"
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
        handler: 'execution_eb.lambda_handler',
        // handler: 'execution_trigger.lambda_handler', // Descomentar para ejecución en paralelo
        role: lambdaExecutionSFRole,
        timeout: cdk.Duration.seconds(60),
        environment:{
          "ARN_STEP_FUNCTION": stepFunction.stateMachineArn,
          "QUEUE_URL": queue.queueUrl
        }
      });

      return lambdaExecute;
      // lambdaExecute.addEventSource(new lambdaEventSources.SqsEventSource(queue, {
      //   batchSize: 1  // Evita que se reintenten los mensajes en caso de error
      // }));
  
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

      const athena_read_and_write_s3_policy = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions:[
          "s3:*"
        ],
        resources:[
          "arn:aws:s3:::aws-athena-query-results-*",
          "arn:aws:s3:::athena-results-initium-des/*",
          "arn:aws:s3:::athena-results-initium-des",
          "arn:aws:s3:::des-data-initium/data_des/*",
          "arn:aws:s3:::des-data-initium"
        ]
      })

      const execute_athena_querys_policy = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions:[
          "athena:*"
        ],
        resources:["*"]
      })

      const glue_policy = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions:[
          "glue:*"
        ],
        resources:["*"]
      })


     lambdaGetStatusRol.addToPolicy(dynamo_put_item_policy);
     lambdaGetStatusRol.addToPolicy(cloudwatch);
     lambdaGetStatusRol.addToPolicy(athena_read_and_write_s3_policy);
     lambdaGetStatusRol.addToPolicy(execute_athena_querys_policy);
     lambdaGetStatusRol.addToPolicy(glue_policy);


      return  new lambda.Function(this, `getStatusLambda${suffixDeveloper}`, {
        functionName: `getStatusLambda${suffixDeveloper}`,
        runtime: lambda.Runtime.NODEJS_16_X, 
        code: lambda.Code.fromAsset('lambda/web-socket/default'),
        handler: 'getStatusLambda.handler',
        timeout: cdk.Duration.seconds(30),
        role: lambdaGetStatusRol,
        environment:{
          "ENDPOINT": `https://${websocketApi.ref}.execute-api.${cdk.Aws.REGION}.amazonaws.com/dev`,
          "TABLE_STATUS": tableStatus.tableName,
          "TABLE_CONNECTIONS": tableConnections.tableName,
          "GLUE_DATABASE": "des",
          "GLUE_TABLE": `data_des${suffixDeveloper.replace('-','_')}`
        }
      });     
    }

    private createLambdaIABedrock(props: DesProcessStackProps, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){

      const lambdaIa1Role = new iam.Role(this, `lambda-role-ia-bedrock-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-ia-bedrock-des${suffixDeveloper}`,
        description: 'Rol para función lambda que obtiene las Keys para el proceso de IA.',
      });

      //rol policy
      const s3_inline_policy_data_put = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "s3:ListBucket",
            "s3:PutObject",
            "s3:GetObject"
        ],
        resources: [
          `arn:aws:s3:::${props.bucketImagesName}`,
          `arn:aws:s3:::${props.bucketImagesName}/*`,
          `arn:aws:s3:::${props.bucketImagesPublicName}/`,
          `arn:aws:s3:::${props.bucketImagesPublicName}/*`
        ]
      });

      //bedrock rol policy
      const bedrock_inline_policy_data_put = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "bedrock:*",
        ],
        resources: [
          `*`,
         
        ]
      });

      const ssmPermission = new iam.PolicyStatement({
        actions: [
          "ssm:GetParameter", 
          "ssm:GetParameters"
        ],
        effect: iam.Effect.ALLOW,
        resources: ['*'],
      })
    
      lambdaIa1Role.addToPolicy(cloudwatch);
      lambdaIa1Role.addToPolicy(ssmPermission);
      lambdaIa1Role.addToPolicy(s3_inline_policy_data_put);
      lambdaIa1Role.addToPolicy(bedrock_inline_policy_data_put);

      const awspillow_layer = lambda.LayerVersion.fromLayerVersionArn(
        this,
        `awsPillow${suffixDeveloper}`,
        "arn:aws:lambda:eu-west-1:770693421928:layer:Klayers-p312-Pillow:2"
      );

      return new lambda.Function(this, `IaBedrockDesHandler${suffixDeveloper}`, {
        functionName: `IaBedrockDes${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_12,
        code: lambda.Code.fromAsset('lambda/api-process'),
        handler: 'ia_bedrock.lambda_handler',
        role: lambdaIa1Role,
        timeout: cdk.Duration.seconds(80),
        layers: [awspillow_layer],
        environment: {
          "PUBLIC_BUCKET": props.bucketImagesPublicName,
          "REGION_NAME": "DES-2024-IA-BEDROCK-REGION-NAME",
          "IDENTIFY": "DES-2024-IA-BEDROCK-IDENTIFY",
          "PROMT": "DES-2024-IA-BEDROCK-PROMPT" 
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });

    }

    private createLambdaIABedrockContingencyPlan(props: DesProcessStackProps, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){

      const lambdaIa1Role = new iam.Role(this, `lambda-role-ia-bedrock-des-handler-contingency-plan${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-ia-bedrock-des-contingency-plan${suffixDeveloper}`,
        description: 'Rol para función lambda que obtiene las Keys para el proceso de IA.',
      });

      //rol policy
      const s3_inline_policy_data_put = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "s3:ListBucket",
            "s3:PutObject",
            "s3:GetObject"
        ],
        resources: [
          `arn:aws:s3:::${props.bucketImagesName}`,
          `arn:aws:s3:::${props.bucketImagesName}/*`,
          `arn:aws:s3:::${props.bucketImagesPublicName}/`,
          `arn:aws:s3:::${props.bucketImagesPublicName}/*`
        ]
      });

      //bedrock rol policy
      const bedrock_inline_policy_data_put = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "bedrock:*",
        ],
        resources: [
          `*`,
         
        ]
      });

      const ssmPermission = new iam.PolicyStatement({
        actions: [
          "ssm:GetParameter", 
          "ssm:GetParameters"
        ],
        effect: iam.Effect.ALLOW,
        resources: ['*'],
      })
    
      lambdaIa1Role.addToPolicy(cloudwatch);
      lambdaIa1Role.addToPolicy(ssmPermission);
      lambdaIa1Role.addToPolicy(s3_inline_policy_data_put);
      lambdaIa1Role.addToPolicy(bedrock_inline_policy_data_put);

      const awspillow_layer = lambda.LayerVersion.fromLayerVersionArn(
        this,
        `awsPillowBedrockDesContingencyPlan${suffixDeveloper}`,
        "arn:aws:lambda:eu-west-1:770693421928:layer:Klayers-p312-Pillow:2"
      );

      return new lambda.Function(this, `IaBedrockDesContingencyPlanHandler${suffixDeveloper}`, {
        functionName: `IaBedrockDesContingencyPlan${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_12,
        code: lambda.Code.fromAsset('lambda/api-process'),
        handler: 'ia_bedrock_contingency_plan.lambda_handler',
        role: lambdaIa1Role,
        timeout: cdk.Duration.seconds(80),
        layers: [awspillow_layer],
        environment: {
          "PUBLIC_BUCKET": props.bucketImagesPublicName,
          "REGION_NAME": "DES-2024-IA-BEDROCK-REGION-NAME",
          "IDENTIFY": "DES-2024-IA-BEDROCK-IDENTIFY",
          "PROMT": "DES-2024-IA-BEDROCK-CONTINGENCY-PLAN-PROMPT" 
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });

    }

    private createLambdaIA2(props: DesProcessStackProps, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){

      const lambdaIa2Role = new iam.Role(this, `lambda-role-ia-2-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-ia-2-des${suffixDeveloper}`,
        description: 'Rol para función lambda que envía la imagen al proceso de IA.',
      });

      const s3_inline_policy_data_put = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "s3:ListBucket",
            "s3:PutObject",
            "s3:GetObject"
        ],
        resources: [
          `arn:aws:s3:::${props.bucketImagesName}`,
          `arn:aws:s3:::${props.bucketImagesName}/*`
        ]
      });

      const ssmPermission = new iam.PolicyStatement({
        actions: [
          "ssm:GetParameter", 
          "ssm:GetParameters"
        ],
        effect: iam.Effect.ALLOW,
        resources: ['*'],
      })
    
      lambdaIa2Role.addToPolicy(cloudwatch);
      lambdaIa2Role.addToPolicy(ssmPermission);
      lambdaIa2Role.addToPolicy(s3_inline_policy_data_put);
  
  
      return new lambda.Function(this, `Ia2DesHandler${suffixDeveloper}`, {
        functionName: `Ia2Des${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_9,
        code: lambda.Code.fromAsset('lambda/api-process'),
        handler: 'ia_2.lambda_handler',
        role: lambdaIa2Role,
        timeout: cdk.Duration.seconds(80),
        environment: {
          "TOKEN": "DES-2023-IA-TOON-TOKEN",
          "IDENTIFY": "DES-2023-IA-TOON-IDENTIFY",
          "PUBLIC_BUCKET": props.bucketImagesPublicName
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });

    }

    private createLambdaIA3(cloudwatch: iam.PolicyStatement, suffixDeveloper: string){

      const lambdaIa3Role = new iam.Role(this, `lambda-role-ia-3-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-ia-3-des${suffixDeveloper}`,
        description: 'Rol para función lambda que envía el prompt al proceso de IA.',
      });

      const ssmPermission = new iam.PolicyStatement({
        actions: [
          "ssm:GetParameter", 
          "ssm:GetParameters"
        ],
        effect: iam.Effect.ALLOW,
        resources: ['*'],
      })
    
      lambdaIa3Role.addToPolicy(cloudwatch);
      lambdaIa3Role.addToPolicy(ssmPermission);
  
      return new lambda.Function(this, `Ia3DesHandler${suffixDeveloper}`, {
        functionName: `Ia3Des${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_9,
        code: lambda.Code.fromAsset('lambda/api-process'),
        handler: 'ia_3.lambda_handler',
        role: lambdaIa3Role,
        timeout: cdk.Duration.seconds(80),
        environment: {
          "TOKEN": "DES-2023-IA-TOON-TOKEN",
          "IDENTIFY": "DES-2023-IA-TOON-IDENTIFY",
          "PROMPT": "DES-2023-IA-TOON-PROMPT",
          "IMAGE_WEIGHT": "DES-2023-IA-TOON-IMAGE-WEIGHT"
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });

    }

    private createLambdaIA4(cloudwatch: iam.PolicyStatement, suffixDeveloper: string){

      const lambdaIa4Role = new iam.Role(this, `lambda-role-ia-4-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-ia-4-des${suffixDeveloper}`,
        description: 'Rol para función lambda que envía el prompt al proceso de IA.',
      });
      
      const ssmPermission = new iam.PolicyStatement({
        actions: [
          "ssm:GetParameter", 
          "ssm:GetParameters"
        ],
        effect: iam.Effect.ALLOW,
        resources: ['*'],
      })

      lambdaIa4Role.addToPolicy(cloudwatch);
      lambdaIa4Role.addToPolicy(ssmPermission);
  
      return new lambda.Function(this, `Ia4DesHandler${suffixDeveloper}`, {
        functionName: `Ia4Des${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_9,
        code: lambda.Code.fromAsset('lambda/api-process'),
        handler: 'ia_4.lambda_handler',
        role: lambdaIa4Role,
        timeout: cdk.Duration.seconds(80),
        environment: {
          "TOKEN": "DES-2023-IA-TOON-TOKEN",
          "IDENTIFY": "DES-2023-IA-TOON-IDENTIFY"
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });

    }

    private createLambdaSavePhoto(props: DesProcessStackProps, cloudwatch: iam.PolicyStatement, arn_role_ses: string, suffixDeveloper: string){

      const lambdaSavePhotoRole = new iam.Role(this, `lambda-role-save-photo-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-save-photo-des${suffixDeveloper}`,
        description: 'Rol para función lambda que envía el prompt al proceso de IA.',
        inlinePolicies: {
          'AllowAssumeRoleAndSESSendEmail': new iam.PolicyDocument({
            statements: [
              new iam.PolicyStatement({
                sid: 'AllowAssumeRole',
                effect: iam.Effect.ALLOW,
                actions: ['sts:AssumeRole'],
                resources: [arn_role_ses]
              }),
              new iam.PolicyStatement({
                sid: 'AllowSESSendEmail',
                effect: iam.Effect.ALLOW,
                actions: ['ses:SendEmail'],
                resources: ['*']
              })
            ]
          })
        }
      });
      
      const ssmPermission = new iam.PolicyStatement({
        actions: [
          "ssm:GetParameter", 
          "ssm:GetParameters"
        ],
        effect: iam.Effect.ALLOW,
        resources: ['*'],
      });

      const s3_inline_policy_data_put = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "s3:*"
        ],
        resources: [
          `arn:aws:s3:::${props.bucketImagesName}`,
          `arn:aws:s3:::${props.bucketImagesName}/*`,
          `arn:aws:s3:::${props.bucketImagesPublicName}`,
          `arn:aws:s3:::${props.bucketImagesPublicName}/*`
        ]
      });

      lambdaSavePhotoRole.addToPolicy(cloudwatch);
      lambdaSavePhotoRole.addToPolicy(ssmPermission);
      lambdaSavePhotoRole.addToPolicy(s3_inline_policy_data_put);
  
      return new lambda.Function(this, `SavePhotoDesHandler${suffixDeveloper}`, {
        functionName: `SavePhotoDes${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_12,
        code: lambda.Code.fromAsset('lambda/api-process'),
        handler: 'save_image.lambda_handler',
        role: lambdaSavePhotoRole,
        timeout: cdk.Duration.seconds(80),
        environment:{
          "ROLE_SES": "DES-2023-ROLE-SES",
          "PUBLIC_BUCKET": props.bucketImagesPublicName
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });

    }

    private createLambdaErrorPhoto(table: dynamodb.Table, cloudwatch: iam.PolicyStatement, arn_role_ses: string, suffixDeveloper: string){

      const lambdaErrorPhotoRole = new iam.Role(this, `lambda-role-error-photo-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-error-photo-des${suffixDeveloper}`,
        description: 'Rol para función lambda que envía el prompt al proceso de IA.',
        inlinePolicies: {
          'AllowAssumeRoleAndSESSendEmail': new iam.PolicyDocument({
            statements: [
              new iam.PolicyStatement({
                sid: 'AllowAssumeRole',
                effect: iam.Effect.ALLOW,
                actions: ['sts:AssumeRole'],
                resources: [arn_role_ses]
              }),
              new iam.PolicyStatement({
                sid: 'AllowSESSendEmail',
                effect: iam.Effect.ALLOW,
                actions: ['ses:SendEmail'],
                resources: ['*']
              })
            ]
          })
        }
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

      const ssmPermission = new iam.PolicyStatement({
        actions: [
          "ssm:GetParameter", 
          "ssm:GetParameters"
        ],
        effect: iam.Effect.ALLOW,
        resources: ['*'],
      });

      lambdaErrorPhotoRole.addToPolicy(cloudwatch);
      lambdaErrorPhotoRole.addToPolicy(ssmPermission);
      lambdaErrorPhotoRole.addToPolicy(dynamo_put_item_policy);
  
      return new lambda.Function(this, `ErrorPhotoDesHandler${suffixDeveloper}`, {
        functionName: `ErrorPhotoDes${suffixDeveloper}`,
        runtime: lambda.Runtime.PYTHON_3_9,
        code: lambda.Code.fromAsset('lambda/api-process'),
        handler: 'error_photo.lambda_handler',
        role: lambdaErrorPhotoRole,
        timeout: cdk.Duration.seconds(80),
        environment:{
          "TABLE_NAME": table.tableName,
          "ROLE_SES": "DES-2023-ROLE-SES"
        },
        logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
      });

    }

    /******************************************************/
    /******************************************************/
    /*********** START STATE MACHINE **********************/
    /******************************************************/
    /******************************************************/

    private stateMachineDes(suffixDeveloper: string, lambdaProcessRekognition: lambda.Function, lambdaProcessData: lambda.Function, lambdaUpdateRow: lambda.Function, LambdaIABedrock: lambda.Function, LambdaIABedrockContingencyPlan: lambda.Function,LambdaSavePhoto: lambda.Function, LambdaErrorPhoto: lambda.Function, LambdaForStatus: lambda.Function) {
      const stateMachineRole = new iam.Role(this, `state-machine-role-des-handler${suffixDeveloper}`, {
          assumedBy: new iam.ServicePrincipal('states.amazonaws.com'),
          roleName: `statemachine-role-des-handler${suffixDeveloper}`,
          managedPolicies: [
              iam.ManagedPolicy.fromAwsManagedPolicyName('AWSLambda_FullAccess')
          ]
      });

      const passRekognitionProcess1= new sfn.Pass(this, `Agregar datos de paso 1${suffixDeveloper}`, {
      result: sfn.Result.fromObject({
          process_id: 1,
          process_description: "Procesando en AWS Rekognition"
        }),
        resultPath: '$.change',
      });

      const updateRekognitionProcess2 = new tasks.LambdaInvoke(this, `Actualizar registro a id 1${suffixDeveloper}`, {
        lambdaFunction: lambdaUpdateRow,
        inputPath: "$",
        outputPath: "$",
        resultPath: "$",
      });
  
      const applyRekognitionProcess3 = new tasks.LambdaInvoke(this,`Procesando imagen${suffixDeveloper}`, {
        lambdaFunction: lambdaProcessRekognition,
        inputPath: "$.Payload",
        outputPath: "$.Payload.body",
        resultPath: "$",   
      });

      const choiceRekognitionProcess4 = new sfn.Choice(this, `¿Rekognition detectó personas${suffixDeveloper}?`);

      
      const waitRekognitionProcess4 = new sfn.Wait(this, `Espera Rekognition${suffixDeveloper}`, {
        time: sfn.WaitTime.duration(cdk.Duration.seconds(5))
      });
      
      choiceRekognitionProcess4.when(sfn.Condition.numberGreaterThan('$.persons_number', 0), waitRekognitionProcess4);

      const applyErrorPhotoProcess4 = new tasks.LambdaInvoke(this, `Notificar error en foto${suffixDeveloper}`, {
        lambdaFunction: LambdaErrorPhoto,
        inputPath: "$",
        outputPath: "$",
        resultPath: "$",
      });
      choiceRekognitionProcess4.otherwise(applyErrorPhotoProcess4);
      
      const passAnalyticsProcess5= new sfn.Pass(this, `Agregar datos de paso 2${suffixDeveloper}`, {
        result: sfn.Result.fromObject({
          process_id: 2,
          process_description: "Subiendo datos a DB analítica"
        }),
        resultPath: '$.change',
      });
  
      const updateAnalyticsProcess6 = new tasks.LambdaInvoke(this, `Actualizar registro a id 2${suffixDeveloper}`, {
        lambdaFunction: lambdaUpdateRow,
        inputPath: "$",
        outputPath: "$",
        resultPath: "$",
      });

      const applyAnalyticsProcess7 = new tasks.LambdaInvoke(this,`Procesando datos${suffixDeveloper}`, {
        lambdaFunction: lambdaProcessData,
        inputPath: "$.Payload",
        outputPath: "$.Payload.body",
        resultPath: "$",   
      });
  
      const waitConvertImage8 = new sfn.Wait(this, `Espera datos${suffixDeveloper}`, {
        time: sfn.WaitTime.duration(cdk.Duration.seconds(5))
      });

      const passImageIaProcess9= new sfn.Pass(this, `Agregar datos de paso 3${suffixDeveloper}`, {
        result: sfn.Result.fromObject({
          process_id: 3,
          process_description: "Generando super heroe"
        }),
        resultPath: '$.change',
      });

      const updateAnalyticsProcess10 = new tasks.LambdaInvoke(this, `Actualizar registro a id 3${suffixDeveloper}`, {
        lambdaFunction: lambdaUpdateRow,
        inputPath: "$",
        outputPath: "$",
        resultPath: "$",
      });

      

      const applyIA1Process11 = new tasks.LambdaInvoke(this,`Inicio procesamiento imagen por IA Bedrock${suffixDeveloper}`, {
        lambdaFunction: LambdaIABedrock,
        inputPath: "$.Payload",
        outputPath: "$",
        resultPath: "$",   
      });

      
      applyIA1Process11.addRetry({
        backoffRate: 4,
        maxAttempts: 2,
        maxDelay: cdk.Duration.seconds(5),
        jitterStrategy: sfn.JitterType.FULL,
      })
      
      const choiceIa1Process12 = new sfn.Choice(this, `¿Error en procesamiento de imagen por Bedrock IA${suffixDeveloper}?`);
      
      
      
      // const waitReintentar14 = new sfn.Wait(this, `Reintento cartoon Bedrock${suffixDeveloper}`, {
      //   time: sfn.WaitTime.duration(cdk.Duration.seconds(5))
      // });
      
      const applyIAContingencyPlanProcess11 = new tasks.LambdaInvoke(this,`Inicio procesamiento imagen por IA Bedrock Contingecy Plan${suffixDeveloper}`, {
        lambdaFunction: LambdaIABedrockContingencyPlan,
        inputPath: "$.Payload",
        outputPath: "$",
        resultPath: "$",   
      });


      const Fail = new sfn.Fail(this, `fail-${suffixDeveloper}`, {
        error: 'WorkflowFailure',
        cause: "Something went wrong",
      });

      //waitReintentar14.next(Fail);
      choiceIa1Process12.otherwise(applyIAContingencyPlanProcess11);
      
      
      const choiceIa4Process20 = new sfn.Choice(this, `¿Esta lista la imagen${suffixDeveloper}?`);
      //choiceIa4Process19.when(sfn.Condition.numberEquals('$.Payload.statusCode', 200), choiceIa4Process20);
      //choiceIa4Process19.otherwise(waitReintentar14);
      
      
      /* const waitReintentar21 = new sfn.Wait(this, `Espera imagen${suffixDeveloper}`, {
        time: sfn.WaitTime.duration(cdk.Duration.seconds(5))
      }); */
      /* choiceIa4Process20.when(sfn.Condition.numberEquals('$.Payload.continue', 1), waitReintentar21);
      waitReintentar21.next(applyIA3Process18); */
      
      const passSaveImageProcess22_1= new sfn.Pass(this, `Filtrar Body paso 4${suffixDeveloper}`, {
        outputPath: "$.Payload.body",
      });

      applyIAContingencyPlanProcess11.next(passSaveImageProcess22_1); //Descomentar para ciclo infinito

      choiceIa1Process12.when(sfn.Condition.numberEquals('$.Payload.statusCode', 200), passSaveImageProcess22_1);

      choiceIa4Process20.otherwise(passSaveImageProcess22_1);

      const passSaveImageProcess22_2= new sfn.Pass(this, `Agregar datos de paso 4${suffixDeveloper}`, {
        result: sfn.Result.fromObject({
          process_id: 4,
          process_description: "Enviendo imagen de super heroe"
        }),
        resultPath: '$.change',
      });
      passSaveImageProcess22_1.next(passSaveImageProcess22_2);

      const updateSaveImageProcess23 = new tasks.LambdaInvoke(this, `Actualizar registro a id 4${suffixDeveloper}`, {
        lambdaFunction: lambdaUpdateRow,
        inputPath: "$",
        outputPath: "$",
        resultPath: "$",
      });
      passSaveImageProcess22_2.next(updateSaveImageProcess23);

      const SavePhotoProcess22 = new tasks.LambdaInvoke(this,`Proceso Save images${suffixDeveloper}`, {
        lambdaFunction: LambdaSavePhoto,
        inputPath: "$.Payload",
        resultPath: "$",   
      });
      updateSaveImageProcess23.next(SavePhotoProcess22);
      // choiceIa4Process20.otherwise(SavePhotoProcess22);

      const passFinishProcess23_1= new sfn.Pass(this, `Filtrar Body paso 5${suffixDeveloper}`, {
        outputPath: "$.Payload",
      });
      SavePhotoProcess22.next(passFinishProcess23_1);

      const passFinishProcess23 = new sfn.Pass(this, `Agregar datos de paso 5${suffixDeveloper}`, {
        result: sfn.Result.fromObject({
          process_id: 5,
          process_description: "Finalizado"
        }),
        resultPath: '$.change',
      });
      passFinishProcess23_1.next(passFinishProcess23);

      const updateFinishProcess24 = new tasks.LambdaInvoke(this, `Actualizar registro a id 5${suffixDeveloper}`, {
        lambdaFunction: lambdaUpdateRow,
        inputPath: "$",
        outputPath: "$",
        resultPath: "$",
      });
      passFinishProcess23.next(updateFinishProcess24);

      const executeSocket = new tasks.LambdaInvoke(this, `Ejecutar Socket${suffixDeveloper}`, {
        lambdaFunction: LambdaForStatus,
        inputPath: "$",
        outputPath: "$",
        resultPath: "$",
      });
      updateFinishProcess24.next(executeSocket);
      //LambdaForStatus

      waitRekognitionProcess4
      .next(passAnalyticsProcess5)
      .next(updateAnalyticsProcess6)
      .next(applyAnalyticsProcess7)
      .next(waitConvertImage8)
      .next(passImageIaProcess9)
      .next(updateAnalyticsProcess10)
      .next(applyIA1Process11)
      .next(choiceIa1Process12)
      
  
      return new sfn.StateMachine(this, `state-machine-des${suffixDeveloper}`, {
        stateMachineType: sfn.StateMachineType.STANDARD,
        stateMachineName: `state-machine-des${suffixDeveloper}`,
        role: stateMachineRole,
        definition: passRekognitionProcess1
        .next(updateRekognitionProcess2)
        .next(applyRekognitionProcess3)
        .next(choiceRekognitionProcess4)
        // .next(waitRekognitionProcess4)
        // .next(passAnalyticsProcess5)
        // .next(updateAnalyticsProcess6)
        // .next(applyAnalyticsProcess7)
        // .next(waitConvertImage8)
        // .next(passImageIaProcess9)
        // .next(updateAnalyticsProcess10)
        // .next(applyIA1Process11)
        // .next(choiceIa1Process12)
      });  
    }

    /******************************************************/
    /******************************************************/
    /******************* START SNS ************************/
    /******************************************************/
    /******************************************************/

    private createSuccessSNS(lambda: lambda.Function, suffixDeveloper: string){
      const topic = new sns.Topic(this, `sns-topic-des-success-${suffixDeveloper}`,{
        displayName: `Tópico SNS para ejecuciones correctas`,
        topicName: `sns-topic-des-success-${suffixDeveloper}`
      });
      topic.addSubscription(new sns_subscriptions.LambdaSubscription(lambda));

      return topic;
    }

    private createFailSNS(lambda: lambda.Function, suffixDeveloper: string){
      const topic = new sns.Topic(this, `sns-topic-des-fail-${suffixDeveloper}`,{
        displayName: `Tópico SNS para ejecuciones erroneas`,
        topicName: `sns-topic-des-fail-${suffixDeveloper}`
      });

      //topic.addSubscription(new sns_subscriptions.LambdaSubscription(lambda));
      topic.addSubscription(new sns_subscriptions.EmailSubscription('daquino@initiumsoft.com'));

      return topic;
    }

    /******************************************************/
    /******************************************************/
    /*********** START ALARMS CLOUDWATCH ******************/
    /******************************************************/
    /******************************************************/

    private createSuccessMetric(StepFunction: sfn.StateMachine, snsSuccess: sns.Topic, suffixDeveloper: string){
      // Crea la alarma de CloudWatch
      const alarm = new cloudwatch.Alarm(this, `StepFunctionDesSuccessAlarm${suffixDeveloper}`, {
        metric: StepFunction.metricSucceeded(),
        alarmName: `StepFunctionDesSuccessAlarm${suffixDeveloper}`,
        threshold: 1, // Ejemplo: activar la alarma si hay al menos 1 ejecución fallida
        evaluationPeriods: 1, // Evaluar durante un solo período para activar la alarma
        comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        alarmDescription: 'La Step Function ha tenido ejecuciones correctas',
      });
      alarm.addAlarmAction(new cloudwatchActions.SnsAction(snsSuccess));

    }

    private createFailMetric(StepFunction: sfn.StateMachine, snsFail: sns.Topic, suffixDeveloper: string){
      // Crea la alarma de CloudWatch
      const alarm = new cloudwatch.Alarm(this, `StepFunctionDesFailAlarm${suffixDeveloper}`, {
        metric: StepFunction.metricFailed(),
        alarmName: `StepFunctionDesFailAlarm${suffixDeveloper}`,
        threshold: 1, // Ejemplo: activar la alarma si hay al menos 1 ejecución fallida
        evaluationPeriods: 1, // Evaluar durante un solo período para activar la alarma
        comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        alarmDescription: 'La Step Function ha tenido ejecuciones fallidas',
      });
      alarm.addAlarmAction(new cloudwatchActions.SnsAction(snsFail));
    }

    /******************************************************/
    /******************************************************/
    /*********** START EventBridge ************************/
    /******************************************************/
    /******************************************************/
    private createEventBridgeSf(lambda: lambda.Function, suffixDeveloper: string){
      const rule = new events.Rule(
        this,
        `des-EventBridgeSf${suffixDeveloper}`, {
        ruleName: `des-EventBridgeSf${suffixDeveloper}`,
        enabled: true,
        schedule: events.Schedule.cron({minute: '*'}),
        description: `Regla encargada de inicializar el proceso cada minuto`
      });
      rule.addTarget(new targets.LambdaFunction(lambda, {event: events.RuleTargetInput.fromObject({})}));
    }

    private createEventBridgeSocket(lambda: lambda.Function, suffixDeveloper: string){

      const rule = new events.Rule(
        this,
        `des-EventBridgeSocket${suffixDeveloper}`, {
        ruleName: `des-EventBridgeSocket${suffixDeveloper}`,
        enabled: true,
        schedule: events.Schedule.cron({minute: '*/5'}),
        description: `Regla encargada de inicializar el proceso cada minuto`
      });
      rule.addTarget(new targets.LambdaFunction(lambda, {event: events.RuleTargetInput.fromObject({})}));

    }
}