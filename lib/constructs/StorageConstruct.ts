import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';

export interface StorageConstructProps {
    suffixDeveloper: string;
}

export class StorageConstruct extends Construct {
    public readonly tableDes: dynamodb.Table;
    public readonly tableConnections: dynamodb.Table;

    constructor(scope: Construct, id: string, props: StorageConstructProps) {
        super(scope, id);

        this.tableDes = new dynamodb.Table(this, `table-des${props.suffixDeveloper}`, {
            tableName: `table-des${props.suffixDeveloper}`,
            partitionKey: { name: 'rowid', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
            removalPolicy: cdk.RemovalPolicy.DESTROY,
            stream: dynamodb.StreamViewType.OLD_IMAGE
        });

        this.tableConnections = new dynamodb.Table(this, `table-des-ws-connections${props.suffixDeveloper}`, {
            tableName: `table-des-ws-connections${props.suffixDeveloper}`,
            partitionKey: { name: 'connectionId', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
            removalPolicy: cdk.RemovalPolicy.DESTROY
        });
    }
}