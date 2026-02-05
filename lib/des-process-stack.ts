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
import { MessagingConstruct } from './constructs/MessagingConstruct';
import { CoreLambdas } from './constructs/lambdas/CoreLambdas';
import { AiLambdas } from './constructs/lambdas/AiLambdas';
import { UtilityLambdas } from './constructs/lambdas/UtilityLambdas';
import { RestApiConstruct } from './constructs/RestApiConstruct';
import { WebSocketApiConstruct } from './constructs/WebSocketApiConstruct';
import { WorkflowConstruct } from './constructs/WorkflowConstruct';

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

      const messaging = new MessagingConstruct(this, 'Messaging', { suffixDeveloper });
      const queue = messaging.mainQueue;
      
      const storage = new StorageConstruct(this, 'Storage', { suffixDeveloper });
      const dynamoTable = storage.tableDes;
      const connectionsTable = storage.tableConnections;
      

      /** End SQS and DynamoDB */

      /** Start Lambda Functions */

      const coreLambdas = new CoreLambdas(this, 'CoreLambdas', {
        table: dynamoTable,
        queue: queue,
        cloudwatchPolicy: cloudwatch_create_log_groups,
        arnRoleSes: arn_role_ses,
        suffixDeveloper: suffixDeveloper,
        bucketImagesName: props.bucketImagesName,
        bucketImagesPublicName: props.bucketImagesPublicName
      });

      const lambdaRegistry = coreLambdas.lambdaRegistry;
      const lambdaVerifyToken = coreLambdas.lambdaVerifyToken;
      const lambdaUpdateRow = coreLambdas.lambdaUpdateRow;
      const lambdaSendTask = coreLambdas.lambdaSendTask;

      const aiLambdas = new AiLambdas(this, 'AiLambdas', {
        cloudwatchPolicy: cloudwatch_create_log_groups,
        suffixDeveloper: suffixDeveloper,
        bucketImagesName: props.bucketImagesName,
        bucketImagesPublicName: props.bucketImagesPublicName,
        bucketDataName: props.bucketDataName
      });

      const LambdaIABedrockContingencyPlan = aiLambdas.lambdaIABedrockContingencyPlan;

      const LambdaSavePhoto = utilityLambdas.lambdaSavePhoto;
      const LambdaErrorPhoto = utilityLambdas.lambdaErrorPhoto;
      
      
      /** End Lambda Functions */
      
      /** Start Apigateway Rest */
      
      const restApi = new RestApiConstruct(this, 'RestApi', {
        bucketImagesName: props.bucketImagesName,
        suffixDeveloper: suffixDeveloper,
        lambdaSendTask: lambdaSendTask,
        authorizer: auth
      });

      const apiGatewayPhotos = restApi.api;
      
      /** End Apigateway Rest */
      
      
      /** Start Apigateway Websocket */
      
      const webSocketApiConstruct = new WebSocketApiConstruct(this, 'WebSocketApiConstruct', {
        suffixDeveloper: suffixDeveloper
      });

      const WebSocketApi = webSocketApiConstruct.api;

      const utilityLambdas = new UtilityLambdas(this, 'UtilityLambdas', {
        tableDes: dynamoTable,
        tableConnections: connectionsTable,
        cloudwatchPolicy: cloudwatch_create_log_groups,
        arnRoleSes: arn_role_ses,
        suffixDeveloper: suffixDeveloper,
        bucketImagesName: props.bucketImagesName,
        bucketImagesPublicName: props.bucketImagesPublicName,
        websocketApiId: WebSocketApi.ref
      });

      const LambdaForStatus = utilityLambdas.lambdaGetStatus;
      const lambdaConnectionsWs = utilityLambdas.lambdaConnectionsWs;
      const lambdaDeleteConnections = utilityLambdas.lambdaDeleteConnections;
      const auth = utilityLambdas.authorizer;

      webSocketApiConstruct.addRoutes(LambdaForStatus, lambdaConnectionsWs, lambdaDeleteConnections, suffixDeveloper);

      /** End Apigateway Websocket */

      // cdk.Tags.of(this).add("Project", "Digital Enterprise Show 2023");
      // cdk.Tags.of(this).add("suffixDeveloper", suffixDeveloper);

      /** Start Step Function */
      new WorkflowConstruct(this, 'Workflow', {
        suffixDeveloper: suffixDeveloper,
        lambdaProcessRekognition: lambdaProcessRekognition,
        lambdaProcessData: lambdaProcessData,
        lambdaUpdateRow: lambdaUpdateRow,
        lambdaIABedrock: LambdaIABedrock,
        lambdaIABedrockContingencyPlan: LambdaIABedrockContingencyPlan,
        lambdaSavePhoto: LambdaSavePhoto,
        lambdaErrorPhoto: LambdaErrorPhoto,
        lambdaForStatus: LambdaForStatus,
        queue: queue,
        snsFail: messaging.failTopic,
        cloudwatchPolicy: cloudwatch_create_log_groups
      });
      /** End Step Function */
      
      /** Start Lambda with SQS Trigger */
      // const LambdaExecutionSF = this.createLambdaExecutionSF(stateMachine, queue, cloudwatch_create_log_groups, suffixDeveloper);
      /** End Lambda with SQS Trigger */

      /** Star SNS */
      //const snsSuccess = this.createSuccessSNS(LambdaExecutionSF, suffixDeveloper);
      // const snsFail = this.createFailSNS(LambdaExecutionSF, suffixDeveloper);
      /** End SNS */

      /** Star CloudWatch Alarms */
      //this.createSuccessMetric(stateMachine, snsSuccess, suffixDeveloper);
      // this.createFailMetric(stateMachine, snsFail, suffixDeveloper);
      /** End CloudWatch Alarms */

      LambdaForStatus.addEventSource(new lambdaEventSources.DynamoEventSource(dynamoTable, {
        startingPosition: lambda.StartingPosition.TRIM_HORIZON,
        batchSize: 1,
      }));

      /** Star EventBridge */
      // this.createEventBridgeSf(LambdaExecutionSF, suffixDeveloper);
      // this.createEventBridgeSocket(LambdaForStatus, suffixDeveloper);
      /** End EventBridge */

    }


    /******************************************************/
    /******************************************************/
    /*********** START APIGATEWAY FUNCTIONS ***************/
    /******************************************************/
    /******************************************************/

    /******************************************************/
    /******************************************************/
    /*********** START STATE MACHINE **********************/
    /******************************************************/
    /******************************************************/

     

    /******************************************************/
    /******************************************************/
    /*********** START DYNAMODB FUNCTIONS *****************/
    /******************************************************/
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
    /*********** START SQS FUNCTIONS **********************/
    /******************************************************/
    /******************************************************/

    
        

    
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

        /******************************************************/
        /******************************************************/
        /*********** START STATE MACHINE **********************/
        /******************************************************/
        /******************************************************/
        
    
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

    }

    