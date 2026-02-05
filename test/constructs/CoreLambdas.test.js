"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const cdk = require("aws-cdk-lib");
const assertions_1 = require("aws-cdk-lib/assertions");
const dynamodb = require("aws-cdk-lib/aws-dynamodb");
const sqs = require("aws-cdk-lib/aws-sqs");
const iam = require("aws-cdk-lib/aws-iam");
const CoreLambdas_1 = require("../../lib/constructs/lambdas/CoreLambdas");
test('CoreLambdas creates business logic lambdas', () => {
    const stack = new cdk.Stack();
    const table = new dynamodb.Table(stack, 'Table', {
        partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING }
    });
    const queue = new sqs.Queue(stack, 'Queue');
    const policy = new iam.PolicyStatement({ actions: ['logs:*'], resources: ['*'] });
    new CoreLambdas_1.CoreLambdas(stack, 'CoreLambdas', {
        table,
        queue,
        cloudwatchPolicy: policy,
        arnRoleSes: 'arn:aws:iam::123456789012:role/ses-role',
        suffixDeveloper: '-dev',
        bucketImagesName: 'images-bucket',
        bucketImagesPublicName: 'public-bucket'
    });
    const template = assertions_1.Template.fromStack(stack);
    // Expecting 5 lambdas (4 business + 1 Log Retention Handler)
    template.resourceCountIs('AWS::Lambda::Function', 5);
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'RegistryDes-dev',
        Handler: 'registry.lambda_handler',
        Runtime: 'python3.9'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'VerifyTokenDes-dev',
        Handler: 'verify_token.lambda_handler',
        Runtime: 'python3.9'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'UpdateRowDes-dev',
        Handler: 'update_row.lambda_handler',
        Runtime: 'python3.9'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'SendTaskDes-dev',
        Handler: 'send_task.lambda_handler',
        Runtime: 'python3.9'
    });
});
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiQ29yZUxhbWJkYXMudGVzdC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIkNvcmVMYW1iZGFzLnRlc3QudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSxtQ0FBbUM7QUFDbkMsdURBQWtEO0FBQ2xELHFEQUFxRDtBQUNyRCwyQ0FBMkM7QUFDM0MsMkNBQTJDO0FBQzNDLDBFQUF1RTtBQUV2RSxJQUFJLENBQUMsNENBQTRDLEVBQUUsR0FBRyxFQUFFO0lBQ3BELE1BQU0sS0FBSyxHQUFHLElBQUksR0FBRyxDQUFDLEtBQUssRUFBRSxDQUFDO0lBQzlCLE1BQU0sS0FBSyxHQUFHLElBQUksUUFBUSxDQUFDLEtBQUssQ0FBQyxLQUFLLEVBQUUsT0FBTyxFQUFFO1FBQzdDLFlBQVksRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLFFBQVEsQ0FBQyxhQUFhLENBQUMsTUFBTSxFQUFFO0tBQ3BFLENBQUMsQ0FBQztJQUNILE1BQU0sS0FBSyxHQUFHLElBQUksR0FBRyxDQUFDLEtBQUssQ0FBQyxLQUFLLEVBQUUsT0FBTyxDQUFDLENBQUM7SUFDNUMsTUFBTSxNQUFNLEdBQUcsSUFBSSxHQUFHLENBQUMsZUFBZSxDQUFDLEVBQUUsT0FBTyxFQUFFLENBQUMsUUFBUSxDQUFDLEVBQUUsU0FBUyxFQUFFLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxDQUFDO0lBRWxGLElBQUkseUJBQVcsQ0FBQyxLQUFLLEVBQUUsYUFBYSxFQUFFO1FBQ2xDLEtBQUs7UUFDTCxLQUFLO1FBQ0wsZ0JBQWdCLEVBQUUsTUFBTTtRQUN4QixVQUFVLEVBQUUseUNBQXlDO1FBQ3JELGVBQWUsRUFBRSxNQUFNO1FBQ3ZCLGdCQUFnQixFQUFFLGVBQWU7UUFDakMsc0JBQXNCLEVBQUUsZUFBZTtLQUMxQyxDQUFDLENBQUM7SUFFSCxNQUFNLFFBQVEsR0FBRyxxQkFBUSxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUUzQyw2REFBNkQ7SUFDN0QsUUFBUSxDQUFDLGVBQWUsQ0FBQyx1QkFBdUIsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUVyRCxRQUFRLENBQUMscUJBQXFCLENBQUMsdUJBQXVCLEVBQUU7UUFDcEQsWUFBWSxFQUFFLGlCQUFpQjtRQUMvQixPQUFPLEVBQUUseUJBQXlCO1FBQ2xDLE9BQU8sRUFBRSxXQUFXO0tBQ3ZCLENBQUMsQ0FBQztJQUVILFFBQVEsQ0FBQyxxQkFBcUIsQ0FBQyx1QkFBdUIsRUFBRTtRQUNwRCxZQUFZLEVBQUUsb0JBQW9CO1FBQ2xDLE9BQU8sRUFBRSw2QkFBNkI7UUFDdEMsT0FBTyxFQUFFLFdBQVc7S0FDdkIsQ0FBQyxDQUFDO0lBRUgsUUFBUSxDQUFDLHFCQUFxQixDQUFDLHVCQUF1QixFQUFFO1FBQ3BELFlBQVksRUFBRSxrQkFBa0I7UUFDaEMsT0FBTyxFQUFFLDJCQUEyQjtRQUNwQyxPQUFPLEVBQUUsV0FBVztLQUN2QixDQUFDLENBQUM7SUFFSCxRQUFRLENBQUMscUJBQXFCLENBQUMsdUJBQXVCLEVBQUU7UUFDcEQsWUFBWSxFQUFFLGlCQUFpQjtRQUMvQixPQUFPLEVBQUUsMEJBQTBCO1FBQ25DLE9BQU8sRUFBRSxXQUFXO0tBQ3ZCLENBQUMsQ0FBQztBQUNQLENBQUMsQ0FBQyxDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0ICogYXMgY2RrIGZyb20gJ2F3cy1jZGstbGliJztcbmltcG9ydCB7IFRlbXBsYXRlIH0gZnJvbSAnYXdzLWNkay1saWIvYXNzZXJ0aW9ucyc7XG5pbXBvcnQgKiBhcyBkeW5hbW9kYiBmcm9tICdhd3MtY2RrLWxpYi9hd3MtZHluYW1vZGInO1xuaW1wb3J0ICogYXMgc3FzIGZyb20gJ2F3cy1jZGstbGliL2F3cy1zcXMnO1xuaW1wb3J0ICogYXMgaWFtIGZyb20gJ2F3cy1jZGstbGliL2F3cy1pYW0nO1xuaW1wb3J0IHsgQ29yZUxhbWJkYXMgfSBmcm9tICcuLi8uLi9saWIvY29uc3RydWN0cy9sYW1iZGFzL0NvcmVMYW1iZGFzJztcblxudGVzdCgnQ29yZUxhbWJkYXMgY3JlYXRlcyBidXNpbmVzcyBsb2dpYyBsYW1iZGFzJywgKCkgPT4ge1xuICAgIGNvbnN0IHN0YWNrID0gbmV3IGNkay5TdGFjaygpO1xuICAgIGNvbnN0IHRhYmxlID0gbmV3IGR5bmFtb2RiLlRhYmxlKHN0YWNrLCAnVGFibGUnLCB7XG4gICAgICAgIHBhcnRpdGlvbktleTogeyBuYW1lOiAnaWQnLCB0eXBlOiBkeW5hbW9kYi5BdHRyaWJ1dGVUeXBlLlNUUklORyB9XG4gICAgfSk7XG4gICAgY29uc3QgcXVldWUgPSBuZXcgc3FzLlF1ZXVlKHN0YWNrLCAnUXVldWUnKTtcbiAgICBjb25zdCBwb2xpY3kgPSBuZXcgaWFtLlBvbGljeVN0YXRlbWVudCh7IGFjdGlvbnM6IFsnbG9nczoqJ10sIHJlc291cmNlczogWycqJ10gfSk7XG5cbiAgICBuZXcgQ29yZUxhbWJkYXMoc3RhY2ssICdDb3JlTGFtYmRhcycsIHtcbiAgICAgICAgdGFibGUsXG4gICAgICAgIHF1ZXVlLFxuICAgICAgICBjbG91ZHdhdGNoUG9saWN5OiBwb2xpY3ksXG4gICAgICAgIGFyblJvbGVTZXM6ICdhcm46YXdzOmlhbTo6MTIzNDU2Nzg5MDEyOnJvbGUvc2VzLXJvbGUnLFxuICAgICAgICBzdWZmaXhEZXZlbG9wZXI6ICctZGV2JyxcbiAgICAgICAgYnVja2V0SW1hZ2VzTmFtZTogJ2ltYWdlcy1idWNrZXQnLFxuICAgICAgICBidWNrZXRJbWFnZXNQdWJsaWNOYW1lOiAncHVibGljLWJ1Y2tldCdcbiAgICB9KTtcblxuICAgIGNvbnN0IHRlbXBsYXRlID0gVGVtcGxhdGUuZnJvbVN0YWNrKHN0YWNrKTtcblxuICAgIC8vIEV4cGVjdGluZyA1IGxhbWJkYXMgKDQgYnVzaW5lc3MgKyAxIExvZyBSZXRlbnRpb24gSGFuZGxlcilcbiAgICB0ZW1wbGF0ZS5yZXNvdXJjZUNvdW50SXMoJ0FXUzo6TGFtYmRhOjpGdW5jdGlvbicsIDUpO1xuXG4gICAgdGVtcGxhdGUuaGFzUmVzb3VyY2VQcm9wZXJ0aWVzKCdBV1M6OkxhbWJkYTo6RnVuY3Rpb24nLCB7XG4gICAgICAgIEZ1bmN0aW9uTmFtZTogJ1JlZ2lzdHJ5RGVzLWRldicsXG4gICAgICAgIEhhbmRsZXI6ICdyZWdpc3RyeS5sYW1iZGFfaGFuZGxlcicsXG4gICAgICAgIFJ1bnRpbWU6ICdweXRob24zLjknXG4gICAgfSk7XG5cbiAgICB0ZW1wbGF0ZS5oYXNSZXNvdXJjZVByb3BlcnRpZXMoJ0FXUzo6TGFtYmRhOjpGdW5jdGlvbicsIHtcbiAgICAgICAgRnVuY3Rpb25OYW1lOiAnVmVyaWZ5VG9rZW5EZXMtZGV2JyxcbiAgICAgICAgSGFuZGxlcjogJ3ZlcmlmeV90b2tlbi5sYW1iZGFfaGFuZGxlcicsXG4gICAgICAgIFJ1bnRpbWU6ICdweXRob24zLjknXG4gICAgfSk7XG5cbiAgICB0ZW1wbGF0ZS5oYXNSZXNvdXJjZVByb3BlcnRpZXMoJ0FXUzo6TGFtYmRhOjpGdW5jdGlvbicsIHtcbiAgICAgICAgRnVuY3Rpb25OYW1lOiAnVXBkYXRlUm93RGVzLWRldicsXG4gICAgICAgIEhhbmRsZXI6ICd1cGRhdGVfcm93LmxhbWJkYV9oYW5kbGVyJyxcbiAgICAgICAgUnVudGltZTogJ3B5dGhvbjMuOSdcbiAgICB9KTtcblxuICAgIHRlbXBsYXRlLmhhc1Jlc291cmNlUHJvcGVydGllcygnQVdTOjpMYW1iZGE6OkZ1bmN0aW9uJywge1xuICAgICAgICBGdW5jdGlvbk5hbWU6ICdTZW5kVGFza0Rlcy1kZXYnLFxuICAgICAgICBIYW5kbGVyOiAnc2VuZF90YXNrLmxhbWJkYV9oYW5kbGVyJyxcbiAgICAgICAgUnVudGltZTogJ3B5dGhvbjMuOSdcbiAgICB9KTtcbn0pOyJdfQ==