import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as sns_subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';

export interface MessagingConstructProps {
    suffixDeveloper: string;
}

export class MessagingConstruct extends Construct {
    public readonly mainQueue: sqs.Queue;
    public readonly failTopic: sns.Topic;

    constructor(scope: Construct, id: string, props: MessagingConstructProps) {
        super(scope, id);

        const queuedlq = new sqs.Queue(this, `queue-des-dlq-fifo${props.suffixDeveloper}`, {
            visibilityTimeout: cdk.Duration.seconds(300),
            queueName: `queue-des-dlq${props.suffixDeveloper}.fifo`,
            fifo: true,
            contentBasedDeduplication: true,
            retentionPeriod: cdk.Duration.days(14)
        });

        this.mainQueue = new sqs.Queue(this, `queue-des${props.suffixDeveloper}`, {
            visibilityTimeout: cdk.Duration.seconds(300),
            queueName: `queue-des${props.suffixDeveloper}.fifo`,
            fifo: true,
            deadLetterQueue: {
                maxReceiveCount: 1,
                queue: queuedlq
            },
            contentBasedDeduplication: true,
            retentionPeriod: cdk.Duration.days(14)
        });

        this.failTopic = new sns.Topic(this, `sns-topic-des-fail-${props.suffixDeveloper}`, {
            displayName: `Tópico SNS para ejecuciones erroneas`,
            topicName: `sns-topic-des-fail-${props.suffixDeveloper}`
        });

        this.failTopic.addSubscription(new sns_subscriptions.EmailSubscription('daquino@initiumsoft.com'));
    }
}