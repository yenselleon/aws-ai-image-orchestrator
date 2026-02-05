"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const cdk = require("aws-cdk-lib");
const assertions_1 = require("aws-cdk-lib/assertions");
const StorageConstruct_1 = require("../../lib/constructs/StorageConstruct");
test('StorageConstruct creates DynamoDB tables', () => {
    const stack = new cdk.Stack();
    new StorageConstruct_1.StorageConstruct(stack, 'Storage', { suffixDeveloper: '-dev' });
    const template = assertions_1.Template.fromStack(stack);
    // Verify main table
    template.hasResourceProperties('AWS::DynamoDB::Table', {
        TableName: 'table-des-dev',
        KeySchema: [{
                AttributeName: 'rowid',
                KeyType: 'HASH'
            }],
        AttributeDefinitions: [{
                AttributeName: 'rowid',
                AttributeType: 'S'
            }],
        BillingMode: 'PAY_PER_REQUEST',
        StreamSpecification: {
            StreamViewType: 'OLD_IMAGE'
        }
    });
    // Verify connections table
    template.hasResourceProperties('AWS::DynamoDB::Table', {
        TableName: 'table-des-ws-connections-dev',
        KeySchema: [{
                AttributeName: 'connectionId',
                KeyType: 'HASH'
            }],
        AttributeDefinitions: [{
                AttributeName: 'connectionId',
                AttributeType: 'S'
            }],
        BillingMode: 'PAY_PER_REQUEST'
    });
});
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiU3RvcmFnZUNvbnN0cnVjdC50ZXN0LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiU3RvcmFnZUNvbnN0cnVjdC50ZXN0LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7O0FBQUEsbUNBQW1DO0FBQ25DLHVEQUFrRDtBQUNsRCw0RUFBeUU7QUFFekUsSUFBSSxDQUFDLDBDQUEwQyxFQUFFLEdBQUcsRUFBRTtJQUNsRCxNQUFNLEtBQUssR0FBRyxJQUFJLEdBQUcsQ0FBQyxLQUFLLEVBQUUsQ0FBQztJQUM5QixJQUFJLG1DQUFnQixDQUFDLEtBQUssRUFBRSxTQUFTLEVBQUUsRUFBRSxlQUFlLEVBQUUsTUFBTSxFQUFFLENBQUMsQ0FBQztJQUVwRSxNQUFNLFFBQVEsR0FBRyxxQkFBUSxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUUzQyxvQkFBb0I7SUFDcEIsUUFBUSxDQUFDLHFCQUFxQixDQUFDLHNCQUFzQixFQUFFO1FBQ25ELFNBQVMsRUFBRSxlQUFlO1FBQzFCLFNBQVMsRUFBRSxDQUFDO2dCQUNSLGFBQWEsRUFBRSxPQUFPO2dCQUN0QixPQUFPLEVBQUUsTUFBTTthQUNsQixDQUFDO1FBQ0Ysb0JBQW9CLEVBQUUsQ0FBQztnQkFDbkIsYUFBYSxFQUFFLE9BQU87Z0JBQ3RCLGFBQWEsRUFBRSxHQUFHO2FBQ3JCLENBQUM7UUFDRixXQUFXLEVBQUUsaUJBQWlCO1FBQzlCLG1CQUFtQixFQUFFO1lBQ2pCLGNBQWMsRUFBRSxXQUFXO1NBQzlCO0tBQ0osQ0FBQyxDQUFDO0lBRUgsMkJBQTJCO0lBQzNCLFFBQVEsQ0FBQyxxQkFBcUIsQ0FBQyxzQkFBc0IsRUFBRTtRQUNuRCxTQUFTLEVBQUUsOEJBQThCO1FBQ3pDLFNBQVMsRUFBRSxDQUFDO2dCQUNSLGFBQWEsRUFBRSxjQUFjO2dCQUM3QixPQUFPLEVBQUUsTUFBTTthQUNsQixDQUFDO1FBQ0Ysb0JBQW9CLEVBQUUsQ0FBQztnQkFDbkIsYUFBYSxFQUFFLGNBQWM7Z0JBQzdCLGFBQWEsRUFBRSxHQUFHO2FBQ3JCLENBQUM7UUFDRixXQUFXLEVBQUUsaUJBQWlCO0tBQ2pDLENBQUMsQ0FBQztBQUNQLENBQUMsQ0FBQyxDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0ICogYXMgY2RrIGZyb20gJ2F3cy1jZGstbGliJztcbmltcG9ydCB7IFRlbXBsYXRlIH0gZnJvbSAnYXdzLWNkay1saWIvYXNzZXJ0aW9ucyc7XG5pbXBvcnQgeyBTdG9yYWdlQ29uc3RydWN0IH0gZnJvbSAnLi4vLi4vbGliL2NvbnN0cnVjdHMvU3RvcmFnZUNvbnN0cnVjdCc7XG5cbnRlc3QoJ1N0b3JhZ2VDb25zdHJ1Y3QgY3JlYXRlcyBEeW5hbW9EQiB0YWJsZXMnLCAoKSA9PiB7XG4gICAgY29uc3Qgc3RhY2sgPSBuZXcgY2RrLlN0YWNrKCk7XG4gICAgbmV3IFN0b3JhZ2VDb25zdHJ1Y3Qoc3RhY2ssICdTdG9yYWdlJywgeyBzdWZmaXhEZXZlbG9wZXI6ICctZGV2JyB9KTtcblxuICAgIGNvbnN0IHRlbXBsYXRlID0gVGVtcGxhdGUuZnJvbVN0YWNrKHN0YWNrKTtcblxuICAgIC8vIFZlcmlmeSBtYWluIHRhYmxlXG4gICAgdGVtcGxhdGUuaGFzUmVzb3VyY2VQcm9wZXJ0aWVzKCdBV1M6OkR5bmFtb0RCOjpUYWJsZScsIHtcbiAgICAgICAgVGFibGVOYW1lOiAndGFibGUtZGVzLWRldicsXG4gICAgICAgIEtleVNjaGVtYTogW3tcbiAgICAgICAgICAgIEF0dHJpYnV0ZU5hbWU6ICdyb3dpZCcsXG4gICAgICAgICAgICBLZXlUeXBlOiAnSEFTSCdcbiAgICAgICAgfV0sXG4gICAgICAgIEF0dHJpYnV0ZURlZmluaXRpb25zOiBbe1xuICAgICAgICAgICAgQXR0cmlidXRlTmFtZTogJ3Jvd2lkJyxcbiAgICAgICAgICAgIEF0dHJpYnV0ZVR5cGU6ICdTJ1xuICAgICAgICB9XSxcbiAgICAgICAgQmlsbGluZ01vZGU6ICdQQVlfUEVSX1JFUVVFU1QnLFxuICAgICAgICBTdHJlYW1TcGVjaWZpY2F0aW9uOiB7XG4gICAgICAgICAgICBTdHJlYW1WaWV3VHlwZTogJ09MRF9JTUFHRSdcbiAgICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gVmVyaWZ5IGNvbm5lY3Rpb25zIHRhYmxlXG4gICAgdGVtcGxhdGUuaGFzUmVzb3VyY2VQcm9wZXJ0aWVzKCdBV1M6OkR5bmFtb0RCOjpUYWJsZScsIHtcbiAgICAgICAgVGFibGVOYW1lOiAndGFibGUtZGVzLXdzLWNvbm5lY3Rpb25zLWRldicsXG4gICAgICAgIEtleVNjaGVtYTogW3tcbiAgICAgICAgICAgIEF0dHJpYnV0ZU5hbWU6ICdjb25uZWN0aW9uSWQnLFxuICAgICAgICAgICAgS2V5VHlwZTogJ0hBU0gnXG4gICAgICAgIH1dLFxuICAgICAgICBBdHRyaWJ1dGVEZWZpbml0aW9uczogW3tcbiAgICAgICAgICAgIEF0dHJpYnV0ZU5hbWU6ICdjb25uZWN0aW9uSWQnLFxuICAgICAgICAgICAgQXR0cmlidXRlVHlwZTogJ1MnXG4gICAgICAgIH1dLFxuICAgICAgICBCaWxsaW5nTW9kZTogJ1BBWV9QRVJfUkVRVUVTVCdcbiAgICB9KTtcbn0pOyJdfQ==