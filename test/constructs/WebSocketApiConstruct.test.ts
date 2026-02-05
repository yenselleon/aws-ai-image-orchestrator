import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { WebSocketApiConstruct } from '../../lib/constructs/WebSocketApiConstruct';

test('WebSocketApiConstruct creates WebSocket API with routes', () => {
    const stack = new cdk.Stack();
    const mockLambda = new lambda.Function(stack, 'MockLambda', {
        runtime: lambda.Runtime.NODEJS_18_X,
        handler: 'index.handler',
        code: lambda.Code.fromInline('exports.handler = async () => {};')
    });

    const wsApi = new WebSocketApiConstruct(stack, 'WebSocketApi', {
        suffixDeveloper: '-dev'
    });

    wsApi.addRoutes(mockLambda, mockLambda, mockLambda, '-dev');

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::ApiGatewayV2::Api', {
        Name: 'WebSocketApiV1-dev',
        ProtocolType: 'WEBSOCKET'
    });

    template.hasResourceProperties('AWS::ApiGatewayV2::Route', {
        RouteKey: '$connect'
    });

    template.hasResourceProperties('AWS::ApiGatewayV2::Route', {
        RouteKey: '$disconnect'
    });

    template.hasResourceProperties('AWS::ApiGatewayV2::Route', {
        RouteKey: 'DEFAULT'
    });

    template.hasResourceProperties('AWS::ApiGatewayV2::Stage', {
        StageName: 'dev',
        AutoDeploy: true
    });
});
