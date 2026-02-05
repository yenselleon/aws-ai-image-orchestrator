"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const cdk = require("aws-cdk-lib");
const assertions_1 = require("aws-cdk-lib/assertions");
const iam = require("aws-cdk-lib/aws-iam");
const AiLambdas_1 = require("../../lib/constructs/lambdas/AiLambdas");
test('AiLambdas creates AI/ML logic lambdas', () => {
    const stack = new cdk.Stack();
    const policy = new iam.PolicyStatement({ actions: ['logs:*'], resources: ['*'] });
    new AiLambdas_1.AiLambdas(stack, 'AiLambdas', {
        cloudwatchPolicy: policy,
        suffixDeveloper: '-dev',
        bucketImagesName: 'images-bucket',
        bucketImagesPublicName: 'public-bucket',
        bucketDataName: 'data-bucket'
    });
    const template = assertions_1.Template.fromStack(stack);
    // 4 business lambdas + 1 Log Retention Handler
    template.resourceCountIs('AWS::Lambda::Function', 5);
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'ProcessRekognitionDes-dev',
        Handler: 'process-image-rekognition.handler',
        Runtime: 'nodejs18.x'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'ProcessDataDes-dev',
        Handler: 'lambda_function.lambda_handler',
        Runtime: 'python3.9'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'IaBedrockDes-dev',
        Handler: 'ia_bedrock.lambda_handler',
        Runtime: 'python3.12'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'IaBedrockDesContingencyPlan-dev',
        Handler: 'ia_bedrock_contingency_plan.lambda_handler',
        Runtime: 'python3.12'
    });
});
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiQWlMYW1iZGFzLnRlc3QuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyJBaUxhbWJkYXMudGVzdC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFBLG1DQUFtQztBQUNuQyx1REFBa0Q7QUFDbEQsMkNBQTJDO0FBQzNDLHNFQUFtRTtBQUVuRSxJQUFJLENBQUMsdUNBQXVDLEVBQUUsR0FBRyxFQUFFO0lBQy9DLE1BQU0sS0FBSyxHQUFHLElBQUksR0FBRyxDQUFDLEtBQUssRUFBRSxDQUFDO0lBQzlCLE1BQU0sTUFBTSxHQUFHLElBQUksR0FBRyxDQUFDLGVBQWUsQ0FBQyxFQUFFLE9BQU8sRUFBRSxDQUFDLFFBQVEsQ0FBQyxFQUFFLFNBQVMsRUFBRSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsQ0FBQztJQUVsRixJQUFJLHFCQUFTLENBQUMsS0FBSyxFQUFFLFdBQVcsRUFBRTtRQUM5QixnQkFBZ0IsRUFBRSxNQUFNO1FBQ3hCLGVBQWUsRUFBRSxNQUFNO1FBQ3ZCLGdCQUFnQixFQUFFLGVBQWU7UUFDakMsc0JBQXNCLEVBQUUsZUFBZTtRQUN2QyxjQUFjLEVBQUUsYUFBYTtLQUNoQyxDQUFDLENBQUM7SUFFSCxNQUFNLFFBQVEsR0FBRyxxQkFBUSxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUUzQywrQ0FBK0M7SUFDL0MsUUFBUSxDQUFDLGVBQWUsQ0FBQyx1QkFBdUIsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUVyRCxRQUFRLENBQUMscUJBQXFCLENBQUMsdUJBQXVCLEVBQUU7UUFDcEQsWUFBWSxFQUFFLDJCQUEyQjtRQUN6QyxPQUFPLEVBQUUsbUNBQW1DO1FBQzVDLE9BQU8sRUFBRSxZQUFZO0tBQ3hCLENBQUMsQ0FBQztJQUVILFFBQVEsQ0FBQyxxQkFBcUIsQ0FBQyx1QkFBdUIsRUFBRTtRQUNwRCxZQUFZLEVBQUUsb0JBQW9CO1FBQ2xDLE9BQU8sRUFBRSxnQ0FBZ0M7UUFDekMsT0FBTyxFQUFFLFdBQVc7S0FDdkIsQ0FBQyxDQUFDO0lBRUgsUUFBUSxDQUFDLHFCQUFxQixDQUFDLHVCQUF1QixFQUFFO1FBQ3BELFlBQVksRUFBRSxrQkFBa0I7UUFDaEMsT0FBTyxFQUFFLDJCQUEyQjtRQUNwQyxPQUFPLEVBQUUsWUFBWTtLQUN4QixDQUFDLENBQUM7SUFFSCxRQUFRLENBQUMscUJBQXFCLENBQUMsdUJBQXVCLEVBQUU7UUFDcEQsWUFBWSxFQUFFLGlDQUFpQztRQUMvQyxPQUFPLEVBQUUsNENBQTRDO1FBQ3JELE9BQU8sRUFBRSxZQUFZO0tBQ3hCLENBQUMsQ0FBQztBQUNQLENBQUMsQ0FBQyxDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0ICogYXMgY2RrIGZyb20gJ2F3cy1jZGstbGliJztcbmltcG9ydCB7IFRlbXBsYXRlIH0gZnJvbSAnYXdzLWNkay1saWIvYXNzZXJ0aW9ucyc7XG5pbXBvcnQgKiBhcyBpYW0gZnJvbSAnYXdzLWNkay1saWIvYXdzLWlhbSc7XG5pbXBvcnQgeyBBaUxhbWJkYXMgfSBmcm9tICcuLi8uLi9saWIvY29uc3RydWN0cy9sYW1iZGFzL0FpTGFtYmRhcyc7XG5cbnRlc3QoJ0FpTGFtYmRhcyBjcmVhdGVzIEFJL01MIGxvZ2ljIGxhbWJkYXMnLCAoKSA9PiB7XG4gICAgY29uc3Qgc3RhY2sgPSBuZXcgY2RrLlN0YWNrKCk7XG4gICAgY29uc3QgcG9saWN5ID0gbmV3IGlhbS5Qb2xpY3lTdGF0ZW1lbnQoeyBhY3Rpb25zOiBbJ2xvZ3M6KiddLCByZXNvdXJjZXM6IFsnKiddIH0pO1xuXG4gICAgbmV3IEFpTGFtYmRhcyhzdGFjaywgJ0FpTGFtYmRhcycsIHtcbiAgICAgICAgY2xvdWR3YXRjaFBvbGljeTogcG9saWN5LFxuICAgICAgICBzdWZmaXhEZXZlbG9wZXI6ICctZGV2JyxcbiAgICAgICAgYnVja2V0SW1hZ2VzTmFtZTogJ2ltYWdlcy1idWNrZXQnLFxuICAgICAgICBidWNrZXRJbWFnZXNQdWJsaWNOYW1lOiAncHVibGljLWJ1Y2tldCcsXG4gICAgICAgIGJ1Y2tldERhdGFOYW1lOiAnZGF0YS1idWNrZXQnXG4gICAgfSk7XG5cbiAgICBjb25zdCB0ZW1wbGF0ZSA9IFRlbXBsYXRlLmZyb21TdGFjayhzdGFjayk7XG5cbiAgICAvLyA0IGJ1c2luZXNzIGxhbWJkYXMgKyAxIExvZyBSZXRlbnRpb24gSGFuZGxlclxuICAgIHRlbXBsYXRlLnJlc291cmNlQ291bnRJcygnQVdTOjpMYW1iZGE6OkZ1bmN0aW9uJywgNSk7XG5cbiAgICB0ZW1wbGF0ZS5oYXNSZXNvdXJjZVByb3BlcnRpZXMoJ0FXUzo6TGFtYmRhOjpGdW5jdGlvbicsIHtcbiAgICAgICAgRnVuY3Rpb25OYW1lOiAnUHJvY2Vzc1Jla29nbml0aW9uRGVzLWRldicsXG4gICAgICAgIEhhbmRsZXI6ICdwcm9jZXNzLWltYWdlLXJla29nbml0aW9uLmhhbmRsZXInLFxuICAgICAgICBSdW50aW1lOiAnbm9kZWpzMTgueCdcbiAgICB9KTtcblxuICAgIHRlbXBsYXRlLmhhc1Jlc291cmNlUHJvcGVydGllcygnQVdTOjpMYW1iZGE6OkZ1bmN0aW9uJywge1xuICAgICAgICBGdW5jdGlvbk5hbWU6ICdQcm9jZXNzRGF0YURlcy1kZXYnLFxuICAgICAgICBIYW5kbGVyOiAnbGFtYmRhX2Z1bmN0aW9uLmxhbWJkYV9oYW5kbGVyJyxcbiAgICAgICAgUnVudGltZTogJ3B5dGhvbjMuOSdcbiAgICB9KTtcblxuICAgIHRlbXBsYXRlLmhhc1Jlc291cmNlUHJvcGVydGllcygnQVdTOjpMYW1iZGE6OkZ1bmN0aW9uJywge1xuICAgICAgICBGdW5jdGlvbk5hbWU6ICdJYUJlZHJvY2tEZXMtZGV2JyxcbiAgICAgICAgSGFuZGxlcjogJ2lhX2JlZHJvY2subGFtYmRhX2hhbmRsZXInLFxuICAgICAgICBSdW50aW1lOiAncHl0aG9uMy4xMidcbiAgICB9KTtcblxuICAgIHRlbXBsYXRlLmhhc1Jlc291cmNlUHJvcGVydGllcygnQVdTOjpMYW1iZGE6OkZ1bmN0aW9uJywge1xuICAgICAgICBGdW5jdGlvbk5hbWU6ICdJYUJlZHJvY2tEZXNDb250aW5nZW5jeVBsYW4tZGV2JyxcbiAgICAgICAgSGFuZGxlcjogJ2lhX2JlZHJvY2tfY29udGluZ2VuY3lfcGxhbi5sYW1iZGFfaGFuZGxlcicsXG4gICAgICAgIFJ1bnRpbWU6ICdweXRob24zLjEyJ1xuICAgIH0pO1xufSk7XG4iXX0=