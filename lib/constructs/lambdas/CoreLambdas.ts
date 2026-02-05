import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as iam from 'aws-cdk-lib/aws-iam';

export interface CoreLambdasProps {
    table: dynamodb.ITable;
    queue: sqs.IQueue;
    cloudwatchPolicy: iam.PolicyStatement;
    arnRoleSes: string;
    suffixDeveloper: string;
    bucketImagesName: string;
    bucketImagesPublicName: string;
}

export class CoreLambdas extends Construct {
    public readonly lambdaRegistry: lambda.Function;
    public readonly lambdaVerifyToken: lambda.Function;
    public readonly lambdaUpdateRow: lambda.Function;
    public readonly lambdaSendTask: lambda.Function;

    constructor(scope: Construct, id: string, props: CoreLambdasProps) {
        super(scope, id);

        // Registry Lambda
        const lambdaRegistryRole = new iam.Role(this, `lambda-role-registry-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-registry-des${props.suffixDeveloper}`,
            description: 'Rol para función lambda que registra usuarios en DynamoDB.',
            inlinePolicies: {
                'AllowAssumeRoleAndSESSendEmailAndDynamoDB': new iam.PolicyDocument({
                    statements: [
                        new iam.PolicyStatement({
                            sid: 'AllowAssumeRole',
                            effect: iam.Effect.ALLOW,
                            actions: ['sts:AssumeRole'],
                            resources: [props.arnRoleSes]
                        }),
                        new iam.PolicyStatement({
                            sid: 'AllowSESSendEmail',
                            effect: iam.Effect.ALLOW,
                            actions: ['ses:SendEmail'],
                            resources: ['*']
                        }),
                        new iam.PolicyStatement({
                            sid: 'AllowDynamoDBActions',
                            effect: iam.Effect.ALLOW,
                            actions: ['dynamodb:PutItem', 'dynamodb:Query', 'dynamodb:Scan', 'dynamodb:GetItem', 'dynamodb:BatchGetItem'],
                            resources: [`${props.table.tableArn}`, `${props.table.tableArn}/*`]
                        })
                    ]
                })
            }
        });

        const ssmPermission = new iam.PolicyStatement({
            actions: ["ssm:GetParameter", "ssm:GetParameters"],
            effect: iam.Effect.ALLOW,
            resources: ['*'],
        });

        lambdaRegistryRole.addToPolicy(props.cloudwatchPolicy);
        lambdaRegistryRole.addToPolicy(ssmPermission);

        this.lambdaRegistry = new lambda.Function(this, `RegistryDesHandler${props.suffixDeveloper}`, {
            functionName: `RegistryDes${props.suffixDeveloper}`,
            runtime: lambda.Runtime.PYTHON_3_9,
            code: lambda.Code.fromAsset('lambda/api-process'),
            handler: 'registry.lambda_handler',
            role: lambdaRegistryRole,
            timeout: cdk.Duration.seconds(20),
            environment: {
                "TABLE_NAME": props.table.tableName,
                "ROLE_SES": "DES-2023-ROLE-SES"
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });

        // Verify Token Lambda
        const lambdaVerifyTokenRole = new iam.Role(this, `lambda-role-verify-token-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-verify-token-des${props.suffixDeveloper}`,
            description: 'Rol para función lambda que verifica token de usuario en dynamodb.',
        });

        const dynamoPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ['dynamodb:PutItem', 'dynamodb:Query', 'dynamodb:Scan', 'dynamodb:GetItem', 'dynamodb:BatchGetItem'],
            resources: [`${props.table.tableArn}`, `${props.table.tableArn}/*`]
        });

        lambdaVerifyTokenRole.addToPolicy(dynamoPolicy);
        lambdaVerifyTokenRole.addToPolicy(props.cloudwatchPolicy);

        this.lambdaVerifyToken = new lambda.Function(this, `VerifyTokenDesHandler${props.suffixDeveloper}`, {
            functionName: `VerifyTokenDes${props.suffixDeveloper}`,
            runtime: lambda.Runtime.PYTHON_3_9,
            code: lambda.Code.fromAsset('lambda/api-process'),
            handler: 'verify_token.lambda_handler',
            role: lambdaVerifyTokenRole,
            timeout: cdk.Duration.seconds(20),
            environment: {
                "TABLE_NAME": props.table.tableName
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });

        // Update Row Lambda
        const lambdaUpdateRowRole = new iam.Role(this, `lambda-role-update-row-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-update-row-des${props.suffixDeveloper}`,
            description: 'Rol para función lambda que actualiza el registro en dynamodb.',
        });

        lambdaUpdateRowRole.addToPolicy(dynamoPolicy);
        lambdaUpdateRowRole.addToPolicy(props.cloudwatchPolicy);

        this.lambdaUpdateRow = new lambda.Function(this, `UpdateRowDesHandler${props.suffixDeveloper}`, {
            functionName: `UpdateRowDes${props.suffixDeveloper}`,
            runtime: lambda.Runtime.PYTHON_3_9,
            code: lambda.Code.fromAsset('lambda/api-process'),
            handler: 'update_row.lambda_handler',
            role: lambdaUpdateRowRole,
            timeout: cdk.Duration.seconds(20),
            environment: {
                "TABLE_NAME": props.table.tableName
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });

        // Send Task Lambda
        const lambdaSendTaskRole = new iam.Role(this, `lambda-role-send-task-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-send-task-des${props.suffixDeveloper}`,
            description: 'Rol para función lambda que envía las ejecuciones de las fotos.',
        });

        const sqsPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ['sqs:SendMessage'],
            resources: [props.queue.queueArn]
        });

        const s3Policy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ["s3:*"],
            resources: [
                `arn:aws:s3:::${props.bucketImagesName}`,
                `arn:aws:s3:::${props.bucketImagesName}/*`,
                `arn:aws:s3:::${props.bucketImagesPublicName}`,
                `arn:aws:s3:::${props.bucketImagesPublicName}/*`
            ]
        });

        lambdaSendTaskRole.addToPolicy(dynamoPolicy);
        lambdaSendTaskRole.addToPolicy(sqsPolicy);
        lambdaSendTaskRole.addToPolicy(ssmPermission);
        lambdaSendTaskRole.addToPolicy(s3Policy);
        lambdaSendTaskRole.addToPolicy(props.cloudwatchPolicy);

        this.lambdaSendTask = new lambda.Function(this, `SendTaskDesHandler${props.suffixDeveloper}`, {
            functionName: `SendTaskDes${props.suffixDeveloper}`,
            runtime: lambda.Runtime.PYTHON_3_9,
            code: lambda.Code.fromAsset('lambda/api-process'),
            handler: 'send_task.lambda_handler',
            role: lambdaSendTaskRole,
            timeout: cdk.Duration.seconds(20),
            environment: {
                "TABLE_NAME": props.table.tableName,
                "QUEUE_URL": props.queue.queueUrl
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });
    }
}