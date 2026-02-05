import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { StorageConstruct } from '../../lib/constructs/StorageConstruct';

test('StorageConstruct creates DynamoDB tables', () => {
    const stack = new cdk.Stack();
    new StorageConstruct(stack, 'Storage', { suffixDeveloper: '-dev' });

    const template = Template.fromStack(stack);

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