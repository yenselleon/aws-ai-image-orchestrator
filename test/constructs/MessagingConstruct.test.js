"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const cdk = require("aws-cdk-lib");
const assertions_1 = require("aws-cdk-lib/assertions");
const MessagingConstruct_1 = require("../../lib/constructs/MessagingConstruct");
test('MessagingConstruct creates SQS queue and SNS topic', () => {
    const stack = new cdk.Stack();
    new MessagingConstruct_1.MessagingConstruct(stack, 'Messaging', { suffixDeveloper: '-dev' });
    const template = assertions_1.Template.fromStack(stack);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiTWVzc2FnaW5nQ29uc3RydWN0LnRlc3QuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyJNZXNzYWdpbmdDb25zdHJ1Y3QudGVzdC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFBLG1DQUFtQztBQUNuQyx1REFBa0Q7QUFDbEQsZ0ZBQTZFO0FBRTdFLElBQUksQ0FBQyxvREFBb0QsRUFBRSxHQUFHLEVBQUU7SUFDNUQsTUFBTSxLQUFLLEdBQUcsSUFBSSxHQUFHLENBQUMsS0FBSyxFQUFFLENBQUM7SUFDOUIsSUFBSSx1Q0FBa0IsQ0FBQyxLQUFLLEVBQUUsV0FBVyxFQUFFLEVBQUUsZUFBZSxFQUFFLE1BQU0sRUFBRSxDQUFDLENBQUM7SUFFeEUsTUFBTSxRQUFRLEdBQUcscUJBQVEsQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7SUFFM0MsbUJBQW1CO0lBQ25CLFFBQVEsQ0FBQyxxQkFBcUIsQ0FBQyxpQkFBaUIsRUFBRTtRQUM5QyxTQUFTLEVBQUUsb0JBQW9CO1FBQy9CLFNBQVMsRUFBRSxJQUFJO0tBQ2xCLENBQUMsQ0FBQztJQUVILGFBQWE7SUFDYixRQUFRLENBQUMscUJBQXFCLENBQUMsaUJBQWlCLEVBQUU7UUFDOUMsU0FBUyxFQUFFLHdCQUF3QjtRQUNuQyxTQUFTLEVBQUUsSUFBSTtLQUNsQixDQUFDLENBQUM7SUFFSCxtQkFBbUI7SUFDbkIsUUFBUSxDQUFDLHFCQUFxQixDQUFDLGlCQUFpQixFQUFFO1FBQzlDLFNBQVMsRUFBRSx5QkFBeUI7S0FDdkMsQ0FBQyxDQUFDO0FBQ1AsQ0FBQyxDQUFDLENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgKiBhcyBjZGsgZnJvbSAnYXdzLWNkay1saWInO1xuaW1wb3J0IHsgVGVtcGxhdGUgfSBmcm9tICdhd3MtY2RrLWxpYi9hc3NlcnRpb25zJztcbmltcG9ydCB7IE1lc3NhZ2luZ0NvbnN0cnVjdCB9IGZyb20gJy4uLy4uL2xpYi9jb25zdHJ1Y3RzL01lc3NhZ2luZ0NvbnN0cnVjdCc7XG5cbnRlc3QoJ01lc3NhZ2luZ0NvbnN0cnVjdCBjcmVhdGVzIFNRUyBxdWV1ZSBhbmQgU05TIHRvcGljJywgKCkgPT4ge1xuICAgIGNvbnN0IHN0YWNrID0gbmV3IGNkay5TdGFjaygpO1xuICAgIG5ldyBNZXNzYWdpbmdDb25zdHJ1Y3Qoc3RhY2ssICdNZXNzYWdpbmcnLCB7IHN1ZmZpeERldmVsb3BlcjogJy1kZXYnIH0pO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBUZW1wbGF0ZS5mcm9tU3RhY2soc3RhY2spO1xuXG4gICAgLy8gVmVyaWZ5IFNRUyBRdWV1ZVxuICAgIHRlbXBsYXRlLmhhc1Jlc291cmNlUHJvcGVydGllcygnQVdTOjpTUVM6OlF1ZXVlJywge1xuICAgICAgICBRdWV1ZU5hbWU6ICdxdWV1ZS1kZXMtZGV2LmZpZm8nLFxuICAgICAgICBGaWZvUXVldWU6IHRydWVcbiAgICB9KTtcblxuICAgIC8vIFZlcmlmeSBETFFcbiAgICB0ZW1wbGF0ZS5oYXNSZXNvdXJjZVByb3BlcnRpZXMoJ0FXUzo6U1FTOjpRdWV1ZScsIHtcbiAgICAgICAgUXVldWVOYW1lOiAncXVldWUtZGVzLWRscS1kZXYuZmlmbycsXG4gICAgICAgIEZpZm9RdWV1ZTogdHJ1ZVxuICAgIH0pO1xuXG4gICAgLy8gVmVyaWZ5IFNOUyBUb3BpY1xuICAgIHRlbXBsYXRlLmhhc1Jlc291cmNlUHJvcGVydGllcygnQVdTOjpTTlM6OlRvcGljJywge1xuICAgICAgICBUb3BpY05hbWU6ICdzbnMtdG9waWMtZGVzLWZhaWwtLWRldidcbiAgICB9KTtcbn0pO1xuIl19