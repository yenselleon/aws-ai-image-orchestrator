"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const cdk = require("aws-cdk-lib");
const assertions_1 = require("aws-cdk-lib/assertions");
const dynamodb = require("aws-cdk-lib/aws-dynamodb");
const iam = require("aws-cdk-lib/aws-iam");
const apigateway = require("aws-cdk-lib/aws-apigateway");
const UtilityLambdas_1 = require("../../lib/constructs/lambdas/UtilityLambdas");
test('UtilityLambdas creates utility and websocket lambdas', () => {
    const stack = new cdk.Stack();
    const tableDes = new dynamodb.Table(stack, 'TableDes', {
        partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING }
    });
    const tableConnections = new dynamodb.Table(stack, 'TableConnections', {
        partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING }
    });
    const policy = new iam.PolicyStatement({ actions: ['logs:*'], resources: ['*'] });
    // Mock RestApi for authorizer
    const api = new apigateway.RestApi(stack, 'Api');
    const utils = new UtilityLambdas_1.UtilityLambdas(stack, 'UtilityLambdas', {
        tableDes,
        tableConnections,
        cloudwatchPolicy: policy,
        arnRoleSes: 'arn:aws:iam::123456789012:role/ses-role',
        suffixDeveloper: '-dev',
        bucketImagesName: 'images-bucket',
        bucketImagesPublicName: 'public-bucket',
        websocketApiId: 'ws-api-id'
    });
    api.root.addMethod('GET', new apigateway.MockIntegration(), {
        authorizer: utils.authorizer
    });
    const template = assertions_1.Template.fromStack(stack);
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'SavePhotoDes-dev',
        Handler: 'save_image.lambda_handler',
        Runtime: 'python3.12'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'ErrorPhotoDes-dev',
        Handler: 'error_photo.lambda_handler',
        Runtime: 'python3.9'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'getStatusLambda-dev',
        Handler: 'getStatusLambda.handler',
        Runtime: 'nodejs16.x'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'ConnectionsWsLambda-dev',
        Handler: 'wsConnections.handler',
        Runtime: 'nodejs18.x'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'DisconnectionsWsLambda-dev',
        Handler: 'disconnectedLambda.handler',
        Runtime: 'nodejs18.x'
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'api-lambda-authorizer-des-dev',
        Handler: 'app.handler',
        Runtime: 'nodejs18.x'
    });
    template.hasResourceProperties('AWS::ApiGateway::Authorizer', {
        Name: 'Authorizer-dev',
        Type: 'REQUEST'
    });
});
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiVXRpbGl0eUxhbWJkYXMudGVzdC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIlV0aWxpdHlMYW1iZGFzLnRlc3QudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSxtQ0FBbUM7QUFDbkMsdURBQWtEO0FBQ2xELHFEQUFxRDtBQUNyRCwyQ0FBMkM7QUFDM0MseURBQXlEO0FBQ3pELGdGQUE2RTtBQUU3RSxJQUFJLENBQUMsc0RBQXNELEVBQUUsR0FBRyxFQUFFO0lBQzlELE1BQU0sS0FBSyxHQUFHLElBQUksR0FBRyxDQUFDLEtBQUssRUFBRSxDQUFDO0lBQzlCLE1BQU0sUUFBUSxHQUFHLElBQUksUUFBUSxDQUFDLEtBQUssQ0FBQyxLQUFLLEVBQUUsVUFBVSxFQUFFO1FBQ25ELFlBQVksRUFBRSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLFFBQVEsQ0FBQyxhQUFhLENBQUMsTUFBTSxFQUFFO0tBQ3BFLENBQUMsQ0FBQztJQUNILE1BQU0sZ0JBQWdCLEdBQUcsSUFBSSxRQUFRLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxrQkFBa0IsRUFBRTtRQUNuRSxZQUFZLEVBQUUsRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxRQUFRLENBQUMsYUFBYSxDQUFDLE1BQU0sRUFBRTtLQUNwRSxDQUFDLENBQUM7SUFDSCxNQUFNLE1BQU0sR0FBRyxJQUFJLEdBQUcsQ0FBQyxlQUFlLENBQUMsRUFBRSxPQUFPLEVBQUUsQ0FBQyxRQUFRLENBQUMsRUFBRSxTQUFTLEVBQUUsQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLENBQUM7SUFFbEYsOEJBQThCO0lBQzlCLE1BQU0sR0FBRyxHQUFHLElBQUksVUFBVSxDQUFDLE9BQU8sQ0FBQyxLQUFLLEVBQUUsS0FBSyxDQUFDLENBQUM7SUFFakQsTUFBTSxLQUFLLEdBQUcsSUFBSSwrQkFBYyxDQUFDLEtBQUssRUFBRSxnQkFBZ0IsRUFBRTtRQUN0RCxRQUFRO1FBQ1IsZ0JBQWdCO1FBQ2hCLGdCQUFnQixFQUFFLE1BQU07UUFDeEIsVUFBVSxFQUFFLHlDQUF5QztRQUNyRCxlQUFlLEVBQUUsTUFBTTtRQUN2QixnQkFBZ0IsRUFBRSxlQUFlO1FBQ2pDLHNCQUFzQixFQUFFLGVBQWU7UUFDdkMsY0FBYyxFQUFFLFdBQVc7S0FDOUIsQ0FBQyxDQUFDO0lBRUgsR0FBRyxDQUFDLElBQUksQ0FBQyxTQUFTLENBQUMsS0FBSyxFQUFFLElBQUksVUFBVSxDQUFDLGVBQWUsRUFBRSxFQUFFO1FBQ3hELFVBQVUsRUFBRSxLQUFLLENBQUMsVUFBVTtLQUMvQixDQUFDLENBQUM7SUFFSCxNQUFNLFFBQVEsR0FBRyxxQkFBUSxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUUzQyxRQUFRLENBQUMscUJBQXFCLENBQUMsdUJBQXVCLEVBQUU7UUFDcEQsWUFBWSxFQUFFLGtCQUFrQjtRQUNoQyxPQUFPLEVBQUUsMkJBQTJCO1FBQ3BDLE9BQU8sRUFBRSxZQUFZO0tBQ3hCLENBQUMsQ0FBQztJQUVILFFBQVEsQ0FBQyxxQkFBcUIsQ0FBQyx1QkFBdUIsRUFBRTtRQUNwRCxZQUFZLEVBQUUsbUJBQW1CO1FBQ2pDLE9BQU8sRUFBRSw0QkFBNEI7UUFDckMsT0FBTyxFQUFFLFdBQVc7S0FDdkIsQ0FBQyxDQUFDO0lBRUgsUUFBUSxDQUFDLHFCQUFxQixDQUFDLHVCQUF1QixFQUFFO1FBQ3BELFlBQVksRUFBRSxxQkFBcUI7UUFDbkMsT0FBTyxFQUFFLHlCQUF5QjtRQUNsQyxPQUFPLEVBQUUsWUFBWTtLQUN4QixDQUFDLENBQUM7SUFFSCxRQUFRLENBQUMscUJBQXFCLENBQUMsdUJBQXVCLEVBQUU7UUFDcEQsWUFBWSxFQUFFLHlCQUF5QjtRQUN2QyxPQUFPLEVBQUUsdUJBQXVCO1FBQ2hDLE9BQU8sRUFBRSxZQUFZO0tBQ3hCLENBQUMsQ0FBQztJQUVILFFBQVEsQ0FBQyxxQkFBcUIsQ0FBQyx1QkFBdUIsRUFBRTtRQUNwRCxZQUFZLEVBQUUsNEJBQTRCO1FBQzFDLE9BQU8sRUFBRSw0QkFBNEI7UUFDckMsT0FBTyxFQUFFLFlBQVk7S0FDeEIsQ0FBQyxDQUFDO0lBRUgsUUFBUSxDQUFDLHFCQUFxQixDQUFDLHVCQUF1QixFQUFFO1FBQ3BELFlBQVksRUFBRSwrQkFBK0I7UUFDN0MsT0FBTyxFQUFFLGFBQWE7UUFDdEIsT0FBTyxFQUFFLFlBQVk7S0FDeEIsQ0FBQyxDQUFDO0lBRUgsUUFBUSxDQUFDLHFCQUFxQixDQUFDLDZCQUE2QixFQUFFO1FBQzFELElBQUksRUFBRSxnQkFBZ0I7UUFDdEIsSUFBSSxFQUFFLFNBQVM7S0FDbEIsQ0FBQyxDQUFDO0FBQ1AsQ0FBQyxDQUFDLENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgKiBhcyBjZGsgZnJvbSAnYXdzLWNkay1saWInO1xuaW1wb3J0IHsgVGVtcGxhdGUgfSBmcm9tICdhd3MtY2RrLWxpYi9hc3NlcnRpb25zJztcbmltcG9ydCAqIGFzIGR5bmFtb2RiIGZyb20gJ2F3cy1jZGstbGliL2F3cy1keW5hbW9kYic7XG5pbXBvcnQgKiBhcyBpYW0gZnJvbSAnYXdzLWNkay1saWIvYXdzLWlhbSc7XG5pbXBvcnQgKiBhcyBhcGlnYXRld2F5IGZyb20gJ2F3cy1jZGstbGliL2F3cy1hcGlnYXRld2F5JztcbmltcG9ydCB7IFV0aWxpdHlMYW1iZGFzIH0gZnJvbSAnLi4vLi4vbGliL2NvbnN0cnVjdHMvbGFtYmRhcy9VdGlsaXR5TGFtYmRhcyc7XG5cbnRlc3QoJ1V0aWxpdHlMYW1iZGFzIGNyZWF0ZXMgdXRpbGl0eSBhbmQgd2Vic29ja2V0IGxhbWJkYXMnLCAoKSA9PiB7XG4gICAgY29uc3Qgc3RhY2sgPSBuZXcgY2RrLlN0YWNrKCk7XG4gICAgY29uc3QgdGFibGVEZXMgPSBuZXcgZHluYW1vZGIuVGFibGUoc3RhY2ssICdUYWJsZURlcycsIHtcbiAgICAgICAgcGFydGl0aW9uS2V5OiB7IG5hbWU6ICdpZCcsIHR5cGU6IGR5bmFtb2RiLkF0dHJpYnV0ZVR5cGUuU1RSSU5HIH1cbiAgICB9KTtcbiAgICBjb25zdCB0YWJsZUNvbm5lY3Rpb25zID0gbmV3IGR5bmFtb2RiLlRhYmxlKHN0YWNrLCAnVGFibGVDb25uZWN0aW9ucycsIHtcbiAgICAgICAgcGFydGl0aW9uS2V5OiB7IG5hbWU6ICdpZCcsIHR5cGU6IGR5bmFtb2RiLkF0dHJpYnV0ZVR5cGUuU1RSSU5HIH1cbiAgICB9KTtcbiAgICBjb25zdCBwb2xpY3kgPSBuZXcgaWFtLlBvbGljeVN0YXRlbWVudCh7IGFjdGlvbnM6IFsnbG9nczoqJ10sIHJlc291cmNlczogWycqJ10gfSk7XG5cbiAgICAvLyBNb2NrIFJlc3RBcGkgZm9yIGF1dGhvcml6ZXJcbiAgICBjb25zdCBhcGkgPSBuZXcgYXBpZ2F0ZXdheS5SZXN0QXBpKHN0YWNrLCAnQXBpJyk7XG5cbiAgICBjb25zdCB1dGlscyA9IG5ldyBVdGlsaXR5TGFtYmRhcyhzdGFjaywgJ1V0aWxpdHlMYW1iZGFzJywge1xuICAgICAgICB0YWJsZURlcyxcbiAgICAgICAgdGFibGVDb25uZWN0aW9ucyxcbiAgICAgICAgY2xvdWR3YXRjaFBvbGljeTogcG9saWN5LFxuICAgICAgICBhcm5Sb2xlU2VzOiAnYXJuOmF3czppYW06OjEyMzQ1Njc4OTAxMjpyb2xlL3Nlcy1yb2xlJyxcbiAgICAgICAgc3VmZml4RGV2ZWxvcGVyOiAnLWRldicsXG4gICAgICAgIGJ1Y2tldEltYWdlc05hbWU6ICdpbWFnZXMtYnVja2V0JyxcbiAgICAgICAgYnVja2V0SW1hZ2VzUHVibGljTmFtZTogJ3B1YmxpYy1idWNrZXQnLFxuICAgICAgICB3ZWJzb2NrZXRBcGlJZDogJ3dzLWFwaS1pZCdcbiAgICB9KTtcblxuICAgIGFwaS5yb290LmFkZE1ldGhvZCgnR0VUJywgbmV3IGFwaWdhdGV3YXkuTW9ja0ludGVncmF0aW9uKCksIHtcbiAgICAgICAgYXV0aG9yaXplcjogdXRpbHMuYXV0aG9yaXplclxuICAgIH0pO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBUZW1wbGF0ZS5mcm9tU3RhY2soc3RhY2spO1xuXG4gICAgdGVtcGxhdGUuaGFzUmVzb3VyY2VQcm9wZXJ0aWVzKCdBV1M6OkxhbWJkYTo6RnVuY3Rpb24nLCB7XG4gICAgICAgIEZ1bmN0aW9uTmFtZTogJ1NhdmVQaG90b0Rlcy1kZXYnLFxuICAgICAgICBIYW5kbGVyOiAnc2F2ZV9pbWFnZS5sYW1iZGFfaGFuZGxlcicsXG4gICAgICAgIFJ1bnRpbWU6ICdweXRob24zLjEyJ1xuICAgIH0pO1xuXG4gICAgdGVtcGxhdGUuaGFzUmVzb3VyY2VQcm9wZXJ0aWVzKCdBV1M6OkxhbWJkYTo6RnVuY3Rpb24nLCB7XG4gICAgICAgIEZ1bmN0aW9uTmFtZTogJ0Vycm9yUGhvdG9EZXMtZGV2JyxcbiAgICAgICAgSGFuZGxlcjogJ2Vycm9yX3Bob3RvLmxhbWJkYV9oYW5kbGVyJyxcbiAgICAgICAgUnVudGltZTogJ3B5dGhvbjMuOSdcbiAgICB9KTtcblxuICAgIHRlbXBsYXRlLmhhc1Jlc291cmNlUHJvcGVydGllcygnQVdTOjpMYW1iZGE6OkZ1bmN0aW9uJywge1xuICAgICAgICBGdW5jdGlvbk5hbWU6ICdnZXRTdGF0dXNMYW1iZGEtZGV2JyxcbiAgICAgICAgSGFuZGxlcjogJ2dldFN0YXR1c0xhbWJkYS5oYW5kbGVyJyxcbiAgICAgICAgUnVudGltZTogJ25vZGVqczE2LngnXG4gICAgfSk7XG5cbiAgICB0ZW1wbGF0ZS5oYXNSZXNvdXJjZVByb3BlcnRpZXMoJ0FXUzo6TGFtYmRhOjpGdW5jdGlvbicsIHtcbiAgICAgICAgRnVuY3Rpb25OYW1lOiAnQ29ubmVjdGlvbnNXc0xhbWJkYS1kZXYnLFxuICAgICAgICBIYW5kbGVyOiAnd3NDb25uZWN0aW9ucy5oYW5kbGVyJyxcbiAgICAgICAgUnVudGltZTogJ25vZGVqczE4LngnXG4gICAgfSk7XG5cbiAgICB0ZW1wbGF0ZS5oYXNSZXNvdXJjZVByb3BlcnRpZXMoJ0FXUzo6TGFtYmRhOjpGdW5jdGlvbicsIHtcbiAgICAgICAgRnVuY3Rpb25OYW1lOiAnRGlzY29ubmVjdGlvbnNXc0xhbWJkYS1kZXYnLFxuICAgICAgICBIYW5kbGVyOiAnZGlzY29ubmVjdGVkTGFtYmRhLmhhbmRsZXInLFxuICAgICAgICBSdW50aW1lOiAnbm9kZWpzMTgueCdcbiAgICB9KTtcblxuICAgIHRlbXBsYXRlLmhhc1Jlc291cmNlUHJvcGVydGllcygnQVdTOjpMYW1iZGE6OkZ1bmN0aW9uJywge1xuICAgICAgICBGdW5jdGlvbk5hbWU6ICdhcGktbGFtYmRhLWF1dGhvcml6ZXItZGVzLWRldicsXG4gICAgICAgIEhhbmRsZXI6ICdhcHAuaGFuZGxlcicsXG4gICAgICAgIFJ1bnRpbWU6ICdub2RlanMxOC54J1xuICAgIH0pO1xuXG4gICAgdGVtcGxhdGUuaGFzUmVzb3VyY2VQcm9wZXJ0aWVzKCdBV1M6OkFwaUdhdGV3YXk6OkF1dGhvcml6ZXInLCB7XG4gICAgICAgIE5hbWU6ICdBdXRob3JpemVyLWRldicsXG4gICAgICAgIFR5cGU6ICdSRVFVRVNUJ1xuICAgIH0pO1xufSk7XG4iXX0=