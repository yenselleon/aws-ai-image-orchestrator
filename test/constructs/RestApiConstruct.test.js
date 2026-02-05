"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const cdk = require("aws-cdk-lib");
const assertions_1 = require("aws-cdk-lib/assertions");
const lambda = require("aws-cdk-lib/aws-lambda");
const RestApiConstruct_1 = require("../../lib/constructs/RestApiConstruct");
test('RestApiConstruct creates REST API with resources', () => {
    const stack = new cdk.Stack();
    const mockLambda = new lambda.Function(stack, 'MockLambda', {
        runtime: lambda.Runtime.NODEJS_18_X,
        handler: 'index.handler',
        code: lambda.Code.fromInline('exports.handler = async () => {};')
    });
    new RestApiConstruct_1.RestApiConstruct(stack, 'RestApi', {
        bucketImagesName: 'test-bucket',
        suffixDeveloper: '-dev',
        lambdaSendTask: mockLambda
    });
    const template = assertions_1.Template.fromStack(stack);
    template.hasResourceProperties('AWS::ApiGateway::RestApi', {
        Name: 'Api proyecto DES -dev'
    });
    // Check for PUT method on assets
    template.hasResourceProperties('AWS::ApiGateway::Method', {
        HttpMethod: 'PUT',
        Integration: {
            Type: 'AWS',
            Uri: assertions_1.Match.anyValue() // Uri construction is complex in CFN
        }
    });
    // Check for POST method on send
    template.hasResourceProperties('AWS::ApiGateway::Method', {
        HttpMethod: 'POST'
    });
});
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiUmVzdEFwaUNvbnN0cnVjdC50ZXN0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiUmVzdEFwaUNvbnN0cnVjdC50ZXN0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7O0FBQUEsbUNBQW1DO0FBQ25DLHVEQUF5RDtBQUN6RCxpREFBaUQ7QUFDakQsNEVBQXlFO0FBRXpFLElBQUksQ0FBQyxrREFBa0QsRUFBRSxHQUFHLEVBQUU7SUFDMUQsTUFBTSxLQUFLLEdBQUcsSUFBSSxHQUFHLENBQUMsS0FBSyxFQUFFLENBQUM7SUFDOUIsTUFBTSxVQUFVLEdBQUcsSUFBSSxNQUFNLENBQUMsUUFBUSxDQUFDLEtBQUssRUFBRSxZQUFZLEVBQUU7UUFDeEQsT0FBTyxFQUFFLE1BQU0sQ0FBQyxPQUFPLENBQUMsV0FBVztRQUNuQyxPQUFPLEVBQUUsZUFBZTtRQUN4QixJQUFJLEVBQUUsTUFBTSxDQUFDLElBQUksQ0FBQyxVQUFVLENBQUMsbUNBQW1DLENBQUM7S0FDcEUsQ0FBQyxDQUFDO0lBRUgsSUFBSSxtQ0FBZ0IsQ0FBQyxLQUFLLEVBQUUsU0FBUyxFQUFFO1FBQ25DLGdCQUFnQixFQUFFLGFBQWE7UUFDL0IsZUFBZSxFQUFFLE1BQU07UUFDdkIsY0FBYyxFQUFFLFVBQVU7S0FDN0IsQ0FBQyxDQUFDO0lBRUgsTUFBTSxRQUFRLEdBQUcscUJBQVEsQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7SUFFM0MsUUFBUSxDQUFDLHFCQUFxQixDQUFDLDBCQUEwQixFQUFFO1FBQ3ZELElBQUksRUFBRSx1QkFBdUI7S0FDaEMsQ0FBQyxDQUFDO0lBRUgsaUNBQWlDO0lBQ2pDLFFBQVEsQ0FBQyxxQkFBcUIsQ0FBQyx5QkFBeUIsRUFBRTtRQUN0RCxVQUFVLEVBQUUsS0FBSztRQUNqQixXQUFXLEVBQUU7WUFDVCxJQUFJLEVBQUUsS0FBSztZQUNYLEdBQUcsRUFBRSxrQkFBSyxDQUFDLFFBQVEsRUFBRSxDQUFDLHFDQUFxQztTQUM5RDtLQUNKLENBQUMsQ0FBQztJQUVILGdDQUFnQztJQUNoQyxRQUFRLENBQUMscUJBQXFCLENBQUMseUJBQXlCLEVBQUU7UUFDdEQsVUFBVSxFQUFFLE1BQU07S0FDckIsQ0FBQyxDQUFDO0FBQ1AsQ0FBQyxDQUFDLENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgKiBhcyBjZGsgZnJvbSAnYXdzLWNkay1saWInO1xuaW1wb3J0IHsgVGVtcGxhdGUsIE1hdGNoIH0gZnJvbSAnYXdzLWNkay1saWIvYXNzZXJ0aW9ucyc7XG5pbXBvcnQgKiBhcyBsYW1iZGEgZnJvbSAnYXdzLWNkay1saWIvYXdzLWxhbWJkYSc7XG5pbXBvcnQgeyBSZXN0QXBpQ29uc3RydWN0IH0gZnJvbSAnLi4vLi4vbGliL2NvbnN0cnVjdHMvUmVzdEFwaUNvbnN0cnVjdCc7XG5cbnRlc3QoJ1Jlc3RBcGlDb25zdHJ1Y3QgY3JlYXRlcyBSRVNUIEFQSSB3aXRoIHJlc291cmNlcycsICgpID0+IHtcbiAgICBjb25zdCBzdGFjayA9IG5ldyBjZGsuU3RhY2soKTtcbiAgICBjb25zdCBtb2NrTGFtYmRhID0gbmV3IGxhbWJkYS5GdW5jdGlvbihzdGFjaywgJ01vY2tMYW1iZGEnLCB7XG4gICAgICAgIHJ1bnRpbWU6IGxhbWJkYS5SdW50aW1lLk5PREVKU18xOF9YLFxuICAgICAgICBoYW5kbGVyOiAnaW5kZXguaGFuZGxlcicsXG4gICAgICAgIGNvZGU6IGxhbWJkYS5Db2RlLmZyb21JbmxpbmUoJ2V4cG9ydHMuaGFuZGxlciA9IGFzeW5jICgpID0+IHt9OycpXG4gICAgfSk7XG5cbiAgICBuZXcgUmVzdEFwaUNvbnN0cnVjdChzdGFjaywgJ1Jlc3RBcGknLCB7XG4gICAgICAgIGJ1Y2tldEltYWdlc05hbWU6ICd0ZXN0LWJ1Y2tldCcsXG4gICAgICAgIHN1ZmZpeERldmVsb3BlcjogJy1kZXYnLFxuICAgICAgICBsYW1iZGFTZW5kVGFzazogbW9ja0xhbWJkYVxuICAgIH0pO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBUZW1wbGF0ZS5mcm9tU3RhY2soc3RhY2spO1xuXG4gICAgdGVtcGxhdGUuaGFzUmVzb3VyY2VQcm9wZXJ0aWVzKCdBV1M6OkFwaUdhdGV3YXk6OlJlc3RBcGknLCB7XG4gICAgICAgIE5hbWU6ICdBcGkgcHJveWVjdG8gREVTIC1kZXYnXG4gICAgfSk7XG5cbiAgICAvLyBDaGVjayBmb3IgUFVUIG1ldGhvZCBvbiBhc3NldHNcbiAgICB0ZW1wbGF0ZS5oYXNSZXNvdXJjZVByb3BlcnRpZXMoJ0FXUzo6QXBpR2F0ZXdheTo6TWV0aG9kJywge1xuICAgICAgICBIdHRwTWV0aG9kOiAnUFVUJyxcbiAgICAgICAgSW50ZWdyYXRpb246IHtcbiAgICAgICAgICAgIFR5cGU6ICdBV1MnLFxuICAgICAgICAgICAgVXJpOiBNYXRjaC5hbnlWYWx1ZSgpIC8vIFVyaSBjb25zdHJ1Y3Rpb24gaXMgY29tcGxleCBpbiBDRk5cbiAgICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ2hlY2sgZm9yIFBPU1QgbWV0aG9kIG9uIHNlbmRcbiAgICB0ZW1wbGF0ZS5oYXNSZXNvdXJjZVByb3BlcnRpZXMoJ0FXUzo6QXBpR2F0ZXdheTo6TWV0aG9kJywge1xuICAgICAgICBIdHRwTWV0aG9kOiAnUE9TVCdcbiAgICB9KTtcbn0pOyJdfQ==