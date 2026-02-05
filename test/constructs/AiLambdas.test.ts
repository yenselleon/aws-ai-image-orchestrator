import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import * as iam from 'aws-cdk-lib/aws-iam';
import { AiLambdas } from '../../lib/constructs/lambdas/AiLambdas';

test('AiLambdas creates AI/ML logic lambdas', () => {
    const stack = new cdk.Stack();
    const policy = new iam.PolicyStatement({ actions: ['logs:*'], resources: ['*'] });

    new AiLambdas(stack, 'AiLambdas', {
        cloudwatchPolicy: policy,
        suffixDeveloper: '-dev',
        bucketImagesName: 'images-bucket',
        bucketImagesPublicName: 'public-bucket',
        bucketDataName: 'data-bucket'
    });

    const template = Template.fromStack(stack);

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
