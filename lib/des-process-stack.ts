import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as ssm from 'aws-cdk-lib/aws-ssm';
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
      const cloudwatch_create_log_groups = new cdk.aws_iam.PolicyStatement({
        effect: cdk.aws_iam.Effect.ALLOW,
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

      const lambdaSendTask = coreLambdas.lambdaSendTask;

      const aiLambdas = new AiLambdas(this, 'AiLambdas', {
        cloudwatchPolicy: cloudwatch_create_log_groups,
        suffixDeveloper: suffixDeveloper,
        bucketImagesName: props.bucketImagesName,
        bucketImagesPublicName: props.bucketImagesPublicName,
        bucketDataName: props.bucketDataName
      });

      /** End Lambda Functions */
      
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
      const auth = utilityLambdas.authorizer;

      webSocketApiConstruct.addRoutes(LambdaForStatus, utilityLambdas.lambdaConnectionsWs, utilityLambdas.lambdaDeleteConnections, suffixDeveloper);

      /** End Apigateway Websocket */

      /** Start Apigateway Rest */
      new RestApiConstruct(this, 'RestApi', {
        bucketImagesName: props.bucketImagesName,
        suffixDeveloper: suffixDeveloper,
        lambdaSendTask: lambdaSendTask,
        authorizer: auth
      });
      /** End Apigateway Rest */

      /** Start Step Function */
      new WorkflowConstruct(this, 'Workflow', {
        suffixDeveloper: suffixDeveloper,
        lambdaProcessRekognition: aiLambdas.lambdaProcessRekognition,
        lambdaProcessData: aiLambdas.lambdaProcessData,
        lambdaUpdateRow: coreLambdas.lambdaUpdateRow,
        lambdaIABedrock: aiLambdas.lambdaIABedrock,
        lambdaIABedrockContingencyPlan: aiLambdas.lambdaIABedrockContingencyPlan,
        lambdaSavePhoto: utilityLambdas.lambdaSavePhoto,
        lambdaErrorPhoto: utilityLambdas.lambdaErrorPhoto,
        lambdaForStatus: LambdaForStatus,
        queue: queue,
        snsFail: messaging.failTopic,
        cloudwatchPolicy: cloudwatch_create_log_groups
      });
      /** End Step Function */
      
      LambdaForStatus.addEventSource(new lambdaEventSources.DynamoEventSource(dynamoTable, {
        startingPosition: lambda.StartingPosition.TRIM_HORIZON,
        batchSize: 1,
      }));

    }
}