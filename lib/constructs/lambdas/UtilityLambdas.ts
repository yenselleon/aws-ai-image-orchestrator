import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';

export interface UtilityLambdasProps {
    tableDes: dynamodb.ITable;
    tableConnections: dynamodb.ITable;
    cloudwatchPolicy: iam.PolicyStatement;
    arnRoleSes: string;
    suffixDeveloper: string;
    bucketImagesName: string;
    bucketImagesPublicName: string;
    websocketApiId: string;
}

export class UtilityLambdas extends Construct {
    public readonly lambdaSavePhoto: lambda.Function;
    public readonly lambdaErrorPhoto: lambda.Function;
    public readonly lambdaGetStatus: lambda.Function;
    public readonly lambdaConnectionsWs: lambda.Function;
    public readonly lambdaDeleteConnections: lambda.Function;
    public readonly lambdaAuthorizer: lambda.Function;
    public readonly authorizer: apigateway.RequestAuthorizer;

    constructor(scope: Construct, id: string, props: UtilityLambdasProps) {
        super(scope, id);

        const ssmPermission = new iam.PolicyStatement({
            actions: ["ssm:GetParameter", "ssm:GetParameters"],
            effect: iam.Effect.ALLOW,
            resources: ['*'],
        });

        // Save Photo Lambda
        const lambdaSavePhotoRole = new iam.Role(this, `lambda-role-save-photo-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-save-photo-des${props.suffixDeveloper}`,
            description: 'Rol para función lambda que envía el prompt al proceso de IA.',
            inlinePolicies: {
                'AllowAssumeRoleAndSESSendEmail': new iam.PolicyDocument({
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
                        })
                    ]
                })
            }
        });

        const s3SavePolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ["s3:*"],
            resources: [
                `arn:aws:s3:::${props.bucketImagesName}`,
                `arn:aws:s3:::${props.bucketImagesName}/*`,
                `arn:aws:s3:::${props.bucketImagesPublicName}`,
                `arn:aws:s3:::${props.bucketImagesPublicName}/*`
            ]
        });

        lambdaSavePhotoRole.addToPolicy(props.cloudwatchPolicy);
        lambdaSavePhotoRole.addToPolicy(ssmPermission);
        lambdaSavePhotoRole.addToPolicy(s3SavePolicy);

        this.lambdaSavePhoto = new lambda.Function(this, `SavePhotoDesHandler${props.suffixDeveloper}`, {
            functionName: `SavePhotoDes${props.suffixDeveloper}`,
            runtime: lambda.Runtime.PYTHON_3_12,
            code: lambda.Code.fromAsset('lambda/api-process'),
            handler: 'save_image.lambda_handler',
            role: lambdaSavePhotoRole,
            timeout: cdk.Duration.seconds(80),
            environment: {
                "ROLE_SES": "DES-2023-ROLE-SES",
                "PUBLIC_BUCKET": props.bucketImagesPublicName
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });

        // Error Photo Lambda
        const lambdaErrorPhotoRole = new iam.Role(this, `lambda-role-error-photo-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-error-photo-des${props.suffixDeveloper}`,
            description: 'Rol para función lambda que envía el prompt al proceso de IA.',
            inlinePolicies: {
                'AllowAssumeRoleAndSESSendEmail': new iam.PolicyDocument({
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
                        })
                    ]
                })
            }
        });

        const dynamoPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ['dynamodb:PutItem', 'dynamodb:Query', 'dynamodb:Scan', 'dynamodb:GetItem', 'dynamodb:BatchGetItem'],
            resources: [`${props.tableDes.tableArn}`, `${props.tableDes.tableArn}/*`]
        });

        lambdaErrorPhotoRole.addToPolicy(props.cloudwatchPolicy);
        lambdaErrorPhotoRole.addToPolicy(ssmPermission);
        lambdaErrorPhotoRole.addToPolicy(dynamoPolicy);

        this.lambdaErrorPhoto = new lambda.Function(this, `ErrorPhotoDesHandler${props.suffixDeveloper}`, {
            functionName: `ErrorPhotoDes${props.suffixDeveloper}`,
            runtime: lambda.Runtime.PYTHON_3_9,
            code: lambda.Code.fromAsset('lambda/api-process'),
            handler: 'error_photo.lambda_handler',
            role: lambdaErrorPhotoRole,
            timeout: cdk.Duration.seconds(80),
            environment: {
                "TABLE_NAME": props.tableDes.tableName,
                "ROLE_SES": "DES-2023-ROLE-SES"
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });

        // Get Status Lambda
        const lambdaGetStatusRol = new iam.Role(this, `lambda-role-get-status-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-get-status-des${props.suffixDeveloper}`,
            description: 'Rol para función lambda que busca el status de los usuarios en DynamoDB.',
        });

        const statusDynamoPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ['dynamodb:Scan', "execute-api:Invoke", "execute-api:ManageConnections"],
            resources: [
                `${props.tableConnections.tableArn}`,
                `${props.tableConnections.tableArn}/*`,
                `${props.tableDes.tableArn}`,
                `${props.tableDes.tableArn}/*`,
                "arn:aws:execute-api:*:*:*"
            ]
        });

        const athenaS3Policy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ["s3:*"],
            resources: [
                "arn:aws:s3:::aws-athena-query-results-*",
                "arn:aws:s3:::athena-results-initium-des/*",
                "arn:aws:s3:::athena-results-initium-des",
                "arn:aws:s3:::des-data-initium/data_des/*",
                "arn:aws:s3:::des-data-initium"
            ]
        });

        const athenaPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ["athena:*"],
            resources: ["*"]
        });

        const gluePolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ["glue:*"],
            resources: ["*"]
        });

        lambdaGetStatusRol.addToPolicy(statusDynamoPolicy);
        lambdaGetStatusRol.addToPolicy(props.cloudwatchPolicy);
        lambdaGetStatusRol.addToPolicy(athenaS3Policy);
        lambdaGetStatusRol.addToPolicy(athenaPolicy);
        lambdaGetStatusRol.addToPolicy(gluePolicy);

        this.lambdaGetStatus = new lambda.Function(this, `getStatusLambda${props.suffixDeveloper}`, {
            functionName: `getStatusLambda${props.suffixDeveloper}`,
            runtime: lambda.Runtime.NODEJS_16_X,
            code: lambda.Code.fromAsset('lambda/web-socket/default'),
            handler: 'getStatusLambda.handler',
            timeout: cdk.Duration.seconds(30),
            role: lambdaGetStatusRol,
            environment: {
                "ENDPOINT": `https://${props.websocketApiId}.execute-api.${cdk.Aws.REGION}.amazonaws.com/dev`,
                "TABLE_STATUS": props.tableDes.tableName,
                "TABLE_CONNECTIONS": props.tableConnections.tableName,
                "GLUE_DATABASE": "des",
                "GLUE_TABLE": `data_des${props.suffixDeveloper.replace('-', '_')}`
            }
        });

        // Connections WS Lambda
        const lambdaConnectionsWsRole = new iam.Role(this, `lambda-role-ws-connections-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-ws-connections-des-handler${props.suffixDeveloper}`,
            description: 'Rol para función lambda que crea un nuevo item con la connection del websocket.',
        });

        const connectionsDynamoPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ['dynamodb:PutItem'],
            resources: [`${props.tableConnections.tableArn}`, `${props.tableConnections.tableArn}/*`]
        });

        const invokeLambdaPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ['lambda:*'],
            resources: [this.lambdaGetStatus.functionArn]
        });

        lambdaConnectionsWsRole.addToPolicy(connectionsDynamoPolicy);
        lambdaConnectionsWsRole.addToPolicy(invokeLambdaPolicy);
        lambdaConnectionsWsRole.addToPolicy(props.cloudwatchPolicy);

        this.lambdaConnectionsWs = new lambda.Function(this, `ConnectionsWsLambda${props.suffixDeveloper}`, {
            functionName: `ConnectionsWsLambda${props.suffixDeveloper}`,
            runtime: lambda.Runtime.NODEJS_18_X,
            code: lambda.Code.fromAsset('lambda/web-socket/connected'),
            handler: 'wsConnections.handler',
            role: lambdaConnectionsWsRole,
            environment: {
                "TABLE_NAME": props.tableConnections.tableName,
                "ARN_LAMBDA": this.lambdaGetStatus.functionArn
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });

        // Delete Connections Lambda
        const lambdaDisconnectionsWsRole = new iam.Role(this, `lambda-role-ws-disconnect-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-ws-disconnect-des-handler${props.suffixDeveloper}`,
            description: 'Rol para función lambda que elimina un item con la connection del websocket.',
        });

        const deleteConnectionsDynamoPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ["dynamodb:DeleteItem"],
            resources: [`${props.tableConnections.tableArn}`, `${props.tableConnections.tableArn}/*`]
        });

        lambdaDisconnectionsWsRole.addToPolicy(deleteConnectionsDynamoPolicy);
        lambdaDisconnectionsWsRole.addToPolicy(props.cloudwatchPolicy);

        this.lambdaDeleteConnections = new lambda.Function(this, `DisconnectionsWsLambda${props.suffixDeveloper}`, {
            functionName: `DisconnectionsWsLambda${props.suffixDeveloper}`,
            runtime: lambda.Runtime.NODEJS_18_X,
            code: lambda.Code.fromAsset('lambda/web-socket/disconnected'),
            handler: 'disconnectedLambda.handler',
            role: lambdaDisconnectionsWsRole,
            environment: {
                "TABLE_NAME": props.tableConnections.tableName,
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });

        // API Authorizer Lambda
        this.lambdaAuthorizer = new lambda.Function(this, `api-lambda-authorizer-des${props.suffixDeveloper}`, {
            runtime: lambda.Runtime.NODEJS_18_X,
            memorySize: 128,
            timeout: cdk.Duration.seconds(5),
            handler: 'app.handler',
            code: lambda.Code.fromAsset('lambda/authorizer'),
            functionName: `api-lambda-authorizer-des${props.suffixDeveloper}`,
            environment: {
                SSM_USERNAME: 'DES-2023-AUTHORIZER-USERNAME',
                SSM_PASSWORD: 'DES-2023-AUTHORIZER-PASSWORD'
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });

        this.lambdaAuthorizer.addToRolePolicy(ssmPermission);

        this.authorizer = new apigateway.RequestAuthorizer(this, `Authorizer${props.suffixDeveloper}`, {
            handler: this.lambdaAuthorizer,
            identitySources: [apigateway.IdentitySource.header('Authorization')],
            authorizerName: `Authorizer${props.suffixDeveloper}`,
            resultsCacheTtl: cdk.Duration.hours(1)
        });
    }
}