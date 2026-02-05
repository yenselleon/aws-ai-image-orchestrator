import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { MessagingConstruct } from '../../lib/constructs/MessagingConstruct';

test('MessagingConstruct creates SQS queue and SNS topic', () => {
    const stack = new cdk.Stack();
    new MessagingConstruct(stack, 'Messaging', { suffixDeveloper: '-dev' });

    const template = Template.fromStack(stack);

    // Verify SQS Queue
    template.hasResourceProperties('AWS::SQS::Queue', {
        QueueName: 'queue-des-dev.fifo',
        FifoQueue: true
    });

    // Verify DLQ
    template.hasResourceProperties('AWS::SQS::Queue', {
        QueueName: 'queue-des-dlq-dev.fifo',
        FifoQueue: true
    });

    // Verify SNS Topic
    template.hasResourceProperties('AWS::SNS::Topic', {
        TopicName: 'sns-topic-des-fail--dev'
    });
});
