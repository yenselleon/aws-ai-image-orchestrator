import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as iam from 'aws-cdk-lib/aws-iam';
import { CoreLambdas } from '../../lib/constructs/lambdas/CoreLambdas';

test('CoreLambdas creates business logic lambdas', () => {
    const stack = new cdk.Stack();
    const table = new dynamodb.Table(stack, 'Table', {
        partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING }
    });
    const queue = new sqs.Queue(stack, 'Queue');
    const policy = new iam.PolicyStatement({ actions: ['logs:*'], resources: ['*'] });

    new CoreLambdas(stack, 'CoreLambdas', {
        table,
        queue,
        cloudwatchPolicy: policy,
        arnRoleSes: 'arn:aws:iam::123456789012:role/ses-role',
        suffixDeveloper: '-dev',
        bucketImagesName: 'images-bucket',
        bucketImagesPublicName: 'public-bucket'
    });

    const template = Template.fromStack(stack);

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