import * as cdk from 'aws-cdk-lib';
import { Template, Match } from 'aws-cdk-lib/assertions';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { RestApiConstruct } from '../../lib/constructs/RestApiConstruct';

test('RestApiConstruct creates REST API with resources', () => {
    const stack = new cdk.Stack();
    const mockLambda = new lambda.Function(stack, 'MockLambda', {
        runtime: lambda.Runtime.NODEJS_18_X,
        handler: 'index.handler',
        code: lambda.Code.fromInline('exports.handler = async () => {};')
    });

    new RestApiConstruct(stack, 'RestApi', {
        bucketImagesName: 'test-bucket',
        suffixDeveloper: '-dev',
        lambdaSendTask: mockLambda
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::ApiGateway::RestApi', {
        Name: 'Api proyecto DES -dev'
    });

    // Check for PUT method on assets
    template.hasResourceProperties('AWS::ApiGateway::Method', {
        HttpMethod: 'PUT',
        Integration: {
            Type: 'AWS',
            Uri: Match.anyValue() // Uri construction is complex in CFN
        }
    });

    // Check for POST method on send
    template.hasResourceProperties('AWS::ApiGateway::Method', {
        HttpMethod: 'POST'
    });
});