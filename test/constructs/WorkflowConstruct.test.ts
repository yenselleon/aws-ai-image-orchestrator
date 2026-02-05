import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as iam from 'aws-cdk-lib/aws-iam';
import { WorkflowConstruct } from '../../lib/constructs/WorkflowConstruct';

test('WorkflowConstruct creates Step Function and EventBridge rules', () => {
    const stack = new cdk.Stack();
    const mockLambda = new lambda.Function(stack, 'MockLambda', {
        runtime: lambda.Runtime.NODEJS_18_X,
        handler: 'index.handler',
        code: lambda.Code.fromInline('exports.handler = async () => {};')
    });
    const mockQueue = new sqs.Queue(stack, 'MockQueue');
    const mockTopic = new sns.Topic(stack, 'MockTopic');
    const policy = new iam.PolicyStatement({ actions: ['logs:*'], resources: ['*'] });

    new WorkflowConstruct(stack, 'Workflow', {
        suffixDeveloper: '-dev',
        lambdaProcessRekognition: mockLambda,
        lambdaProcessData: mockLambda,
        lambdaUpdateRow: mockLambda,
        lambdaIABedrock: mockLambda,
        lambdaIABedrockContingencyPlan: mockLambda,
        lambdaSavePhoto: mockLambda,
        lambdaErrorPhoto: mockLambda,
        lambdaForStatus: mockLambda,
        queue: mockQueue,
        snsFail: mockTopic,
        cloudwatchPolicy: policy
    });

    const template = Template.fromStack(stack);

    template.hasResourceProperties('AWS::StepFunctions::StateMachine', {
        StateMachineName: 'state-machine-des-dev'
    });

    template.hasResourceProperties('AWS::Lambda::Function', {
        FunctionName: 'StepFunctionExecutionDes-dev'
    });

    template.hasResourceProperties('AWS::Events::Rule', {
        Name: 'des-EventBridgeSf-dev'
    });

    template.hasResourceProperties('AWS::Events::Rule', {
        Name: 'des-EventBridgeSocket-dev'
    });

    template.hasResourceProperties('AWS::CloudWatch::Alarm', {
        AlarmName: 'StepFunctionDesFailAlarm-dev'
    });
});
