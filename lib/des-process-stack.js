"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DesProcessStack = void 0;
const cdk = require("aws-cdk-lib");
const lambda = require("aws-cdk-lib/aws-lambda");
const lambdaEventSources = require("aws-cdk-lib/aws-lambda-event-sources");
const ssm = require("aws-cdk-lib/aws-ssm");
const StorageConstruct_1 = require("./constructs/StorageConstruct");
const MessagingConstruct_1 = require("./constructs/MessagingConstruct");
const CoreLambdas_1 = require("./constructs/lambdas/CoreLambdas");
const AiLambdas_1 = require("./constructs/lambdas/AiLambdas");
const UtilityLambdas_1 = require("./constructs/lambdas/UtilityLambdas");
const RestApiConstruct_1 = require("./constructs/RestApiConstruct");
const WebSocketApiConstruct_1 = require("./constructs/WebSocketApiConstruct");
const WorkflowConstruct_1 = require("./constructs/WorkflowConstruct");
class DesProcessStack extends cdk.Stack {
    constructor(scope, id, props, suffixDeveloper = "") {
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
        const messaging = new MessagingConstruct_1.MessagingConstruct(this, 'Messaging', { suffixDeveloper });
        const queue = messaging.mainQueue;
        const storage = new StorageConstruct_1.StorageConstruct(this, 'Storage', { suffixDeveloper });
        const dynamoTable = storage.tableDes;
        const connectionsTable = storage.tableConnections;
        /** End SQS and DynamoDB */
        /** Start Lambda Functions */
        const coreLambdas = new CoreLambdas_1.CoreLambdas(this, 'CoreLambdas', {
            table: dynamoTable,
            queue: queue,
            cloudwatchPolicy: cloudwatch_create_log_groups,
            arnRoleSes: arn_role_ses,
            suffixDeveloper: suffixDeveloper,
            bucketImagesName: props.bucketImagesName,
            bucketImagesPublicName: props.bucketImagesPublicName
        });
        const lambdaSendTask = coreLambdas.lambdaSendTask;
        const aiLambdas = new AiLambdas_1.AiLambdas(this, 'AiLambdas', {
            cloudwatchPolicy: cloudwatch_create_log_groups,
            suffixDeveloper: suffixDeveloper,
            bucketImagesName: props.bucketImagesName,
            bucketImagesPublicName: props.bucketImagesPublicName,
            bucketDataName: props.bucketDataName
        });
        /** End Lambda Functions */
        /** Start Apigateway Websocket */
        const webSocketApiConstruct = new WebSocketApiConstruct_1.WebSocketApiConstruct(this, 'WebSocketApiConstruct', {
            suffixDeveloper: suffixDeveloper
        });
        const WebSocketApi = webSocketApiConstruct.api;
        const utilityLambdas = new UtilityLambdas_1.UtilityLambdas(this, 'UtilityLambdas', {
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
        new RestApiConstruct_1.RestApiConstruct(this, 'RestApi', {
            bucketImagesName: props.bucketImagesName,
            suffixDeveloper: suffixDeveloper,
            lambdaSendTask: lambdaSendTask,
            authorizer: auth
        });
        /** End Apigateway Rest */
        /** Start Step Function */
        new WorkflowConstruct_1.WorkflowConstruct(this, 'Workflow', {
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
exports.DesProcessStack = DesProcessStack;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGVzLXByb2Nlc3Mtc3RhY2suanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyJkZXMtcHJvY2Vzcy1zdGFjay50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSxtQ0FBbUM7QUFFbkMsaURBQWlEO0FBQ2pELDJFQUEyRTtBQUMzRSwyQ0FBMkM7QUFDM0Msb0VBQWlFO0FBQ2pFLHdFQUFxRTtBQUNyRSxrRUFBK0Q7QUFDL0QsOERBQTJEO0FBQzNELHdFQUFxRTtBQUNyRSxvRUFBaUU7QUFDakUsOEVBQTJFO0FBQzNFLHNFQUFtRTtBQVFuRSxNQUFhLGVBQWdCLFNBQVEsR0FBRyxDQUFDLEtBQUs7SUFHMUMsWUFBWSxLQUFnQixFQUFFLEVBQVUsRUFBRSxLQUEyQixFQUFFLGtCQUEwQixFQUFFO1FBQ2pHLEtBQUssQ0FBQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEtBQUssQ0FBQyxDQUFDO1FBRXhCLHdCQUF3QjtRQUN4QixNQUFNLDRCQUE0QixHQUFHLElBQUksR0FBRyxDQUFDLE9BQU8sQ0FBQyxlQUFlLENBQUM7WUFDbkUsTUFBTSxFQUFFLEdBQUcsQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEtBQUs7WUFDaEMsT0FBTyxFQUFFO2dCQUNMLHFCQUFxQjtnQkFDckIsc0JBQXNCO2dCQUN0QixtQkFBbUI7YUFDdEI7WUFDRCxTQUFTLEVBQUU7Z0JBQ1QsZ0JBQWdCLEdBQUcsQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDLElBQUksQ0FBQyxDQUFDLE1BQU0sSUFBSSxHQUFHLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxJQUFJLENBQUMsQ0FBQyxPQUFPLElBQUk7YUFDNUU7U0FDRixDQUFDLENBQUM7UUFDSCw0QkFBNEI7UUFFNUIsdUJBQXVCO1FBQ3ZCLE1BQU0sWUFBWSxHQUFHLEdBQUcsQ0FBQyxlQUFlLENBQUMsdUJBQXVCLENBQUMsSUFBSSxFQUFFLG1CQUFtQixDQUFDLENBQUM7UUFDNUYscUJBQXFCO1FBRXJCLDZCQUE2QjtRQUU3QixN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QzlDLGVBQWUsRUFBRSxXQUFXLENBQUMsZUFBZTtZQUM1QyxlQUFlLEVBQUUsU0FBUyxDQUFDLGVBQWU7WUFDMUMsOEJBQThCLEVBQUUsU0FBUyxDQUFDLDhCQUE4QjtZQUN4RSxlQUFlLEVBQUUsY0FBYyxDQUFDLGVBQWU7WUFDL0MsZ0JBQWdCLEVBQUUsY0FBYyxDQUFDLGdCQUFnQjtZQUNqRCxlQUFlLEVBQUUsZUFBZTtZQUNoQyxLQUFLLEVBQUUsS0FBSztZQUNaLE9BQU8sRUFBRSxTQUFTLENBQUMsU0FBUztZQUM1QixnQkFBZ0IsRUFBRSw0QkFBNEI7U0FDL0MsQ0FBQyxDQUFDO1FBQ0gsd0JBQXdCO1FBRXhCLGVBQWUsQ0FBQyxjQUFjLENBQUMsSUFBSSxrQkFBa0IsQ0FBQyxpQkFBaUIsQ0FBQyxXQUFXLEVBQUU7WUFDbkYsZ0JBQWdCLEVBQUUsTUFBTSxDQUFDLGdCQUFnQixDQUFDLFlBQVk7WUFDdEQsU0FBUyxFQUFFLENBQUM7U0FDYixDQUFDLENBQUMsQ0FBQztJQUVOLENBQUM7Q0FDSjtBQXRIRCwwQ0FzSEMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgKiBhcyBjZGsgZnJvbSAnYXdzLWNkay1saWInO1xuaW1wb3J0IHsgQ29uc3RydWN0IH0gZnJvbSAnY29uc3RydWN0cyc7XG5pbXBvcnQgKiBhcyBsYW1iZGEgZnJvbSAnYXdzLWNkay1saWIvYXdzLWxhbWJkYSc7XG5pbXBvcnQgKiBhcyBsYW1iZGFFdmVudFNvdXJjZXMgZnJvbSAnYXdzLWNkay1saWIvYXdzLWxhbWJkYS1ldmVudC1zb3VyY2VzJztcbmltcG9ydCAqIGFzIHNzbSBmcm9tICdhd3MtY2RrLWxpYi9hd3Mtc3NtJztcbmltcG9ydCB7IFN0b3JhZ2VDb25zdHJ1Y3QgfSBmcm9tICcuL2NvbnN0cnVjdHMvU3RvcmFnZUNvbnN0cnVjdCc7XG5pbXBvcnQgeyBNZXNzYWdpbmdDb25zdHJ1Y3QgfSBmcm9tICcuL2NvbnN0cnVjdHMvTWVzc2FnaW5nQ29uc3RydWN0JztcbmltcG9ydCB7IENvcmVMYW1iZGFzIH0gZnJvbSAnLi9jb25zdHJ1Y3RzL2xhbWJkYXMvQ29yZUxhbWJkYXMnO1xuaW1wb3J0IHsgQWlMYW1iZGFzIH0gZnJvbSAnLi9jb25zdHJ1Y3RzL2xhbWJkYXMvQWlMYW1iZGFzJztcbmltcG9ydCB7IFV0aWxpdHlMYW1iZGFzIH0gZnJvbSAnLi9jb25zdHJ1Y3RzL2xhbWJkYXMvVXRpbGl0eUxhbWJkYXMnO1xuaW1wb3J0IHsgUmVzdEFwaUNvbnN0cnVjdCB9IGZyb20gJy4vY29uc3RydWN0cy9SZXN0QXBpQ29uc3RydWN0JztcbmltcG9ydCB7IFdlYlNvY2tldEFwaUNvbnN0cnVjdCB9IGZyb20gJy4vY29uc3RydWN0cy9XZWJTb2NrZXRBcGlDb25zdHJ1Y3QnO1xuaW1wb3J0IHsgV29ya2Zsb3dDb25zdHJ1Y3QgfSBmcm9tICcuL2NvbnN0cnVjdHMvV29ya2Zsb3dDb25zdHJ1Y3QnO1xuXG5pbnRlcmZhY2UgRGVzUHJvY2Vzc1N0YWNrUHJvcHMgZXh0ZW5kcyBjZGsuU3RhY2tQcm9wcyB7XG4gIGJ1Y2tldEltYWdlc05hbWU6IHN0cmluZyxcbiAgYnVja2V0SW1hZ2VzUHVibGljTmFtZTogc3RyaW5nLFxuICBidWNrZXREYXRhTmFtZTogc3RyaW5nXG59XG5cbmV4cG9ydCBjbGFzcyBEZXNQcm9jZXNzU3RhY2sgZXh0ZW5kcyBjZGsuU3RhY2sge1xuXG5cbiAgICBjb25zdHJ1Y3RvcihzY29wZTogQ29uc3RydWN0LCBpZDogc3RyaW5nLCBwcm9wczogRGVzUHJvY2Vzc1N0YWNrUHJvcHMsIHN1ZmZpeERldmVsb3Blcjogc3RyaW5nID0gXCJcIikge1xuICAgICAgc3VwZXIoc2NvcGUsIGlkLCBwcm9wcyk7XG5cbiAgICAgIC8qKiBDbG91ZHdhdGNoIExhbWJkYSAqL1xuICAgICAgY29uc3QgY2xvdWR3YXRjaF9jcmVhdGVfbG9nX2dyb3VwcyA9IG5ldyBjZGsuYXdzX2lhbS5Qb2xpY3lTdGF0ZW1lbnQoe1xuICAgICAgICBlZmZlY3Q6IGNkay5hd3NfaWFtLkVmZmVjdC5BTExPVyxcbiAgICAgICAgYWN0aW9uczogW1xuICAgICAgICAgICAgXCJsb2dzOkNyZWF0ZUxvZ0dyb3VwXCIsXG4gICAgICAgICAgICBcImxvZ3M6Q3JlYXRlTG9nU3RyZWFtXCIsXG4gICAgICAgICAgICBcImxvZ3M6UHV0TG9nRXZlbnRzXCJcbiAgICAgICAgXSxcbiAgICAgICAgcmVzb3VyY2VzOiBbXG4gICAgICAgICAgYGFybjphd3M6bG9nczoke2Nkay5TdGFjay5vZih0aGlzKS5yZWdpb259OiR7Y2RrLlN0YWNrLm9mKHRoaXMpLmFjY291bnR9OipgXG4gICAgICAgIF1cbiAgICAgIH0pO1xuICAgICAgLyoqIEVuZCBDbG91ZHdhdGNoIExhbWJkYSAqL1xuXG4gICAgICAvKiogU3RhcnQgQVJOIGRlIFNFUyAqL1xuICAgICAgY29uc3QgYXJuX3JvbGVfc2VzID0gc3NtLlN0cmluZ1BhcmFtZXRlci52YWx1ZUZvclN0cmluZ1BhcmFtZXRlcih0aGlzLCAnREVTLTIwMjMtUk9MRS1TRVMnKTsgXG4gICAgICAvKiogRW5kIEFSTiBkZSBTRVMgKi9cblxuICAgICAgLyoqIFN0YXJ0IFNRUyBBTkQgRHluYW1vREIgKi9cblxuICAgICAgY29uc3QgbWVzc2FnaW5nID0gbmV3IE1lc3NhZ2luZ0NvbnN0cnVjdCh0aGlzLCAnTWVzc2FnaW5nJywgeyBzdWZmaXhEZXZlbG9wZXIgfSk7XG4gICAgICBjb25zdCBxdWV1ZSA9IG1lc3NhZ2luZy5tYWluUXVldWU7XG4gICAgICBcbiAgICAgIGNvbnN0IHN0b3JhZ2UgPSBuZXcgU3RvcmFnZUNvbnN0cnVjdCh0aGlzLCAnU3RvcmFnZScsIHsgc3VmZml4RGV2ZWxvcGVyIH0pO1xuICAgICAgY29uc3QgZHluYW1vVGFibGUgPSBzdG9yYWdlLnRhYmxlRGVzO1xuICAgICAgY29uc3QgY29ubmVjdGlvbnNUYWJsZSA9IHN0b3JhZ2UudGFibGVDb25uZWN0aW9ucztcbiAgICAgIFxuXG4gICAgICAvKiogRW5kIFNRUyBhbmQgRHluYW1vREIgKi9cblxuICAgICAgLyoqIFN0YXJ0IExhbWJkYSBGdW5jdGlvbnMgKi9cblxuICAgICAgY29uc3QgY29yZUxhbWJkYXMgPSBuZXcgQ29yZUxhbWJkYXModGhpcywgJ0NvcmVMYW1iZGFzJywge1xuICAgICAgICB0YWJsZTogZHluYW1vVGFibGUsXG4gICAgICAgIHF1ZXVlOiBxdWV1ZSxcbiAgICAgICAgY2xvdWR3YXRjaFBvbGljeTogY2xvdWR3YXRjaF9jcmVhdGVfbG9nX2dyb3VwcyxcbiAgICAgICAgYXJuUm9sZVNlczogYXJuX3JvbGVfc2VzLFxuICAgICAgICBzdWZmaXhEZXZlbG9wZXI6IHN1ZmZpeERldmVsb3BlcixcbiAgICAgICAgYnVja2V0SW1hZ2VzTmFtZTogcHJvcHMuYnVja2V0SW1hZ2VzTmFtZSxcbiAgICAgICAgYnVja2V0SW1hZ2VzUHVibGljTmFtZTogcHJvcHMuYnVja2V0SW1hZ2VzUHVibGljTmFtZVxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGxhbWJkYVNlbmRUYXNrID0gY29yZUxhbWJkYXMubGFtYmRhU2VuZFRhc2s7XG5cbiAgICAgIGNvbnN0IGFpTGFtYmRhcyA9IG5ldyBBaUxhbWJkYXModGhpcywgJ0FpTGFtYmRhcycsIHtcbiAgICAgICAgY2xvdWR3YXRjaFBvbGljeTogY2xvdWR3YXRjaF9jcmVhdGVfbG9nX2dyb3VwcyxcbiAgICAgICAgc3VmZml4RGV2ZWxvcGVyOiBzdWZmaXhEZXZlbG9wZXIsXG4gICAgICAgIGJ1Y2tldEltYWdlc05hbWU6IHByb3BzLmJ1Y2tldEltYWdlc05hbWUsXG4gICAgICAgIGJ1Y2tldEltYWdlc1B1YmxpY05hbWU6IHByb3BzLmJ1Y2tldEltYWdlc1B1YmxpY05hbWUsXG4gICAgICAgIGJ1Y2tldERhdGFOYW1lOiBwcm9wcy5idWNrZXREYXRhTmFtZVxuICAgICAgfSk7XG5cbiAgICAgIC8qKiBFbmQgTGFtYmRhIEZ1bmN0aW9ucyAqL1xuICAgICAgXG4gICAgICAvKiogU3RhcnQgQXBpZ2F0ZXdheSBXZWJzb2NrZXQgKi9cbiAgICAgIFxuICAgICAgY29uc3Qgd2ViU29ja2V0QXBpQ29uc3RydWN0ID0gbmV3IFdlYlNvY2tldEFwaUNvbnN0cnVjdCh0aGlzLCAnV2ViU29ja2V0QXBpQ29uc3RydWN0Jywge1xuICAgICAgICBzdWZmaXhEZXZlbG9wZXI6IHN1ZmZpeERldmVsb3BlclxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IFdlYlNvY2tldEFwaSA9IHdlYlNvY2tldEFwaUNvbnN0cnVjdC5hcGk7XG5cbiAgICAgIGNvbnN0IHV0aWxpdHlMYW1iZGFzID0gbmV3IFV0aWxpdHlMYW1iZGFzKHRoaXMsICdVdGlsaXR5TGFtYmRhcycsIHtcbiAgICAgICAgdGFibGVEZXM6IGR5bmFtb1RhYmxlLFxuICAgICAgICB0YWJsZUNvbm5lY3Rpb25zOiBjb25uZWN0aW9uc1RhYmxlLFxuICAgICAgICBjbG91ZHdhdGNoUG9saWN5OiBjbG91ZHdhdGNoX2NyZWF0ZV9sb2dfZ3JvdXBzLFxuICAgICAgICBhcm5Sb2xlU2VzOiBhcm5fcm9sZV9zZXMsXG4gICAgICAgIHN1ZmZpeERldmVsb3Blcjogc3VmZml4RGV2ZWxvcGVyLFxuICAgICAgICBidWNrZXRJbWFnZXNOYW1lOiBwcm9wcy5idWNrZXRJbWFnZXNOYW1lLFxuICAgICAgICBidWNrZXRJbWFnZXNQdWJsaWNOYW1lOiBwcm9wcy5idWNrZXRJbWFnZXNQdWJsaWNOYW1lLFxuICAgICAgICB3ZWJzb2NrZXRBcGlJZDogV2ViU29ja2V0QXBpLnJlZlxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IExhbWJkYUZvclN0YXR1cyA9IHV0aWxpdHlMYW1iZGFzLmxhbWJkYUdldFN0YXR1cztcbiAgICAgIGNvbnN0IGF1dGggPSB1dGlsaXR5TGFtYmRhcy5hdXRob3JpemVyO1xuXG4gICAgICB3ZWJTb2NrZXRBcGlDb25zdHJ1Y3QuYWRkUm91dGVzKExhbWJkYUZvclN0YXR1cywgdXRpbGl0eUxhbWJkYXMubGFtYmRhQ29ubmVjdGlvbnNXcywgdXRpbGl0eUxhbWJkYXMubGFtYmRhRGVsZXRlQ29ubmVjdGlvbnMsIHN1ZmZpeERldmVsb3Blcik7XG5cbiAgICAgIC8qKiBFbmQgQXBpZ2F0ZXdheSBXZWJzb2NrZXQgKi9cblxuICAgICAgLyoqIFN0YXJ0IEFwaWdhdGV3YXkgUmVzdCAqL1xuICAgICAgbmV3IFJlc3RBcGlDb25zdHJ1Y3QodGhpcywgJ1Jlc3RBcGknLCB7XG4gICAgICAgIGJ1Y2tldEltYWdlc05hbWU6IHByb3BzLmJ1Y2tldEltYWdlc05hbWUsXG4gICAgICAgIHN1ZmZpeERldmVsb3Blcjogc3VmZml4RGV2ZWxvcGVyLFxuICAgICAgICBsYW1iZGFTZW5kVGFzazogbGFtYmRhU2VuZFRhc2ssXG4gICAgICAgIGF1dGhvcml6ZXI6IGF1dGhcbiAgICAgIH0pO1xuICAgICAgLyoqIEVuZCBBcGlnYXRld2F5IFJlc3QgKi9cblxuICAgICAgLyoqIFN0YXJ0IFN0ZXAgRnVuY3Rpb24gKi9cbiAgICAgIG5ldyBXb3JrZmxvd0NvbnN0cnVjdCh0aGlzLCAnV29ya2Zsb3cnLCB7XG4gICAgICAgIHN1ZmZpeERldmVsb3Blcjogc3VmZml4RGV2ZWxvcGVyLFxuICAgICAgICBsYW1iZGFQcm9jZXNzUmVrb2duaXRpb246IGFpTGFtYmRhcy5sYW1iZGFQcm9jZXNzUmVrb2duaXRpb24sXG4gICAgICAgIGxhbWJkYVByb2Nlc3NEYXRhOiBhaUxhbWJkYXMubGFtYmRhUHJvY2Vzc0RhdGEsXG4gICAgICAgIGxhbWJkYVVwZGF0ZVJvdzogY29yZUxhbWJkYXMubGFtYmRhVXBkYXRlUm93LFxuICAgICAgICBsYW1iZGFJQUJlZHJvY2s6IGFpTGFtYmRhcy5sYW1iZGFJQUJlZHJvY2ssXG4gICAgICAgIGxhbWJkYUlBQmVkcm9ja0NvbnRpbmdlbmN5UGxhbjogYWlMYW1iZGFzLmxhbWJkYUlBQmVkcm9ja0NvbnRpbmdlbmN5UGxhbixcbiAgICAgICAgbGFtYmRhU2F2ZVBob3RvOiB1dGlsaXR5TGFtYmRhcy5sYW1iZGFTYXZlUGhvdG8sXG4gICAgICAgIGxhbWJkYUVycm9yUGhvdG86IHV0aWxpdHlMYW1iZGFzLmxhbWJkYUVycm9yUGhvdG8sXG4gICAgICAgIGxhbWJkYUZvclN0YXR1czogTGFtYmRhRm9yU3RhdHVzLFxuICAgICAgICBxdWV1ZTogcXVldWUsXG4gICAgICAgIHNuc0ZhaWw6IG1lc3NhZ2luZy5mYWlsVG9waWMsXG4gICAgICAgIGNsb3Vkd2F0Y2hQb2xpY3k6IGNsb3Vkd2F0Y2hfY3JlYXRlX2xvZ19ncm91cHNcbiAgICAgIH0pO1xuICAgICAgLyoqIEVuZCBTdGVwIEZ1bmN0aW9uICovXG4gICAgICBcbiAgICAgIExhbWJkYUZvclN0YXR1cy5hZGRFdmVudFNvdXJjZShuZXcgbGFtYmRhRXZlbnRTb3VyY2VzLkR5bmFtb0V2ZW50U291cmNlKGR5bmFtb1RhYmxlLCB7XG4gICAgICAgIHN0YXJ0aW5nUG9zaXRpb246IGxhbWJkYS5TdGFydGluZ1Bvc2l0aW9uLlRSSU1fSE9SSVpPTixcbiAgICAgICAgYmF0Y2hTaXplOiAxLFxuICAgICAgfSkpO1xuXG4gICAgfVxufSJdfQ==