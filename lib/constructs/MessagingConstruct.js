"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagingConstruct = void 0;
const constructs_1 = require("constructs");
const cdk = require("aws-cdk-lib");
const sqs = require("aws-cdk-lib/aws-sqs");
const sns = require("aws-cdk-lib/aws-sns");
const sns_subscriptions = require("aws-cdk-lib/aws-sns-subscriptions");
class MessagingConstruct extends constructs_1.Construct {
    constructor(scope, id, props) {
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
exports.MessagingConstruct = MessagingConstruct;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiTWVzc2FnaW5nQ29uc3RydWN0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiTWVzc2FnaW5nQ29uc3RydWN0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLDJDQUF1QztBQUN2QyxtQ0FBbUM7QUFDbkMsMkNBQTJDO0FBQzNDLDJDQUEyQztBQUMzQyx1RUFBdUU7QUFNdkUsTUFBYSxrQkFBbUIsU0FBUSxzQkFBUztJQUk3QyxZQUFZLEtBQWdCLEVBQUUsRUFBVSxFQUFFLEtBQThCO1FBQ3BFLEtBQUssQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLENBQUM7UUFFakIsTUFBTSxRQUFRLEdBQUcsSUFBSSxHQUFHLENBQUMsS0FBSyxDQUFDLElBQUksRUFBRSxxQkFBcUIsS0FBSyxDQUFDLGVBQWUsRUFBRSxFQUFFO1lBQy9FLGlCQUFpQixFQUFFLEdBQUcsQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQztZQUM1QyxTQUFTLEVBQUUsZ0JBQWdCLEtBQUssQ0FBQyxlQUFlLE9BQU87WUFDdkQsSUFBSSxFQUFFLElBQUk7WUFDVix5QkFBeUIsRUFBRSxJQUFJO1lBQy9CLGVBQWUsRUFBRSxHQUFHLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUM7U0FDekMsQ0FBQyxDQUFDO1FBRUgsSUFBSSxDQUFDLFNBQVMsR0FBRyxJQUFJLEdBQUcsQ0FBQyxLQUFLLENBQUMsSUFBSSxFQUFFLFlBQVksS0FBSyxDQUFDLGVBQWUsRUFBRSxFQUFFO1lBQ3RFLGlCQUFpQixFQUFFLEdBQUcsQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQztZQUM1QyxTQUFTLEVBQUUsWUFBWSxLQUFLLENBQUMsZUFBZSxPQUFPO1lBQ25ELElBQUksRUFBRSxJQUFJO1lBQ1YsZUFBZSxFQUFFO2dCQUNiLGVBQWUsRUFBRSxDQUFDO2dCQUNsQixLQUFLLEVBQUUsUUFBUTthQUNsQjtZQUNELHlCQUF5QixFQUFFLElBQUk7WUFDL0IsZUFBZSxFQUFFLEdBQUcsQ0FBQyxRQUFRLENBQUMsSUFBSSxDQUFDLEVBQUUsQ0FBQztTQUN6QyxDQUFDLENBQUM7UUFFSCxJQUFJLENBQUMsU0FBUyxHQUFHLElBQUksR0FBRyxDQUFDLEtBQUssQ0FBQyxJQUFJLEVBQUUsc0JBQXNCLEtBQUssQ0FBQyxlQUFlLEVBQUUsRUFBRTtZQUNoRixXQUFXLEVBQUUsc0NBQXNDO1lBQ25ELFNBQVMsRUFBRSxzQkFBc0IsS0FBSyxDQUFDLGVBQWUsRUFBRTtTQUMzRCxDQUFDLENBQUM7UUFFSCxJQUFJLENBQUMsU0FBUyxDQUFDLGVBQWUsQ0FBQyxJQUFJLGlCQUFpQixDQUFDLGlCQUFpQixDQUFDLHlCQUF5QixDQUFDLENBQUMsQ0FBQztJQUN2RyxDQUFDO0NBQ0o7QUFsQ0QsZ0RBa0NDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgQ29uc3RydWN0IH0gZnJvbSAnY29uc3RydWN0cyc7XG5pbXBvcnQgKiBhcyBjZGsgZnJvbSAnYXdzLWNkay1saWInO1xuaW1wb3J0ICogYXMgc3FzIGZyb20gJ2F3cy1jZGstbGliL2F3cy1zcXMnO1xuaW1wb3J0ICogYXMgc25zIGZyb20gJ2F3cy1jZGstbGliL2F3cy1zbnMnO1xuaW1wb3J0ICogYXMgc25zX3N1YnNjcmlwdGlvbnMgZnJvbSAnYXdzLWNkay1saWIvYXdzLXNucy1zdWJzY3JpcHRpb25zJztcblxuZXhwb3J0IGludGVyZmFjZSBNZXNzYWdpbmdDb25zdHJ1Y3RQcm9wcyB7XG4gICAgc3VmZml4RGV2ZWxvcGVyOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBNZXNzYWdpbmdDb25zdHJ1Y3QgZXh0ZW5kcyBDb25zdHJ1Y3Qge1xuICAgIHB1YmxpYyByZWFkb25seSBtYWluUXVldWU6IHNxcy5RdWV1ZTtcbiAgICBwdWJsaWMgcmVhZG9ubHkgZmFpbFRvcGljOiBzbnMuVG9waWM7XG5cbiAgICBjb25zdHJ1Y3RvcihzY29wZTogQ29uc3RydWN0LCBpZDogc3RyaW5nLCBwcm9wczogTWVzc2FnaW5nQ29uc3RydWN0UHJvcHMpIHtcbiAgICAgICAgc3VwZXIoc2NvcGUsIGlkKTtcblxuICAgICAgICBjb25zdCBxdWV1ZWRscSA9IG5ldyBzcXMuUXVldWUodGhpcywgYHF1ZXVlLWRlcy1kbHEtZmlmbyR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIHZpc2liaWxpdHlUaW1lb3V0OiBjZGsuRHVyYXRpb24uc2Vjb25kcygzMDApLFxuICAgICAgICAgICAgcXVldWVOYW1lOiBgcXVldWUtZGVzLWRscSR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfS5maWZvYCxcbiAgICAgICAgICAgIGZpZm86IHRydWUsXG4gICAgICAgICAgICBjb250ZW50QmFzZWREZWR1cGxpY2F0aW9uOiB0cnVlLFxuICAgICAgICAgICAgcmV0ZW50aW9uUGVyaW9kOiBjZGsuRHVyYXRpb24uZGF5cygxNClcbiAgICAgICAgfSk7XG5cbiAgICAgICAgdGhpcy5tYWluUXVldWUgPSBuZXcgc3FzLlF1ZXVlKHRoaXMsIGBxdWV1ZS1kZXMke3Byb3BzLnN1ZmZpeERldmVsb3Blcn1gLCB7XG4gICAgICAgICAgICB2aXNpYmlsaXR5VGltZW91dDogY2RrLkR1cmF0aW9uLnNlY29uZHMoMzAwKSxcbiAgICAgICAgICAgIHF1ZXVlTmFtZTogYHF1ZXVlLWRlcyR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfS5maWZvYCxcbiAgICAgICAgICAgIGZpZm86IHRydWUsXG4gICAgICAgICAgICBkZWFkTGV0dGVyUXVldWU6IHtcbiAgICAgICAgICAgICAgICBtYXhSZWNlaXZlQ291bnQ6IDEsXG4gICAgICAgICAgICAgICAgcXVldWU6IHF1ZXVlZGxxXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAgY29udGVudEJhc2VkRGVkdXBsaWNhdGlvbjogdHJ1ZSxcbiAgICAgICAgICAgIHJldGVudGlvblBlcmlvZDogY2RrLkR1cmF0aW9uLmRheXMoMTQpXG4gICAgICAgIH0pO1xuXG4gICAgICAgIHRoaXMuZmFpbFRvcGljID0gbmV3IHNucy5Ub3BpYyh0aGlzLCBgc25zLXRvcGljLWRlcy1mYWlsLSR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIGRpc3BsYXlOYW1lOiBgVMOzcGljbyBTTlMgcGFyYSBlamVjdWNpb25lcyBlcnJvbmVhc2AsXG4gICAgICAgICAgICB0b3BpY05hbWU6IGBzbnMtdG9waWMtZGVzLWZhaWwtJHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9YFxuICAgICAgICB9KTtcblxuICAgICAgICB0aGlzLmZhaWxUb3BpYy5hZGRTdWJzY3JpcHRpb24obmV3IHNuc19zdWJzY3JpcHRpb25zLkVtYWlsU3Vic2NyaXB0aW9uKCdkYXF1aW5vQGluaXRpdW1zb2Z0LmNvbScpKTtcbiAgICB9XG59Il19