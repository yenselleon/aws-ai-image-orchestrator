import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { UtilityLambdas } from '../../lib/constructs/lambdas/UtilityLambdas';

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

    const utils = new UtilityLambdas(stack, 'UtilityLambdas', {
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

    const template = Template.fromStack(stack);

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
