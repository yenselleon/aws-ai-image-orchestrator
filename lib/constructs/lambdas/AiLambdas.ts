import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';

export interface AiLambdasProps {
    cloudwatchPolicy: iam.PolicyStatement;
    suffixDeveloper: string;
    bucketImagesName: string;
    bucketImagesPublicName: string;
    bucketDataName: string;
}

export class AiLambdas extends Construct {
    public readonly lambdaProcessRekognition: lambda.Function;
    public readonly lambdaProcessData: lambda.Function;
    public readonly lambdaIABedrock: lambda.Function;
    public readonly lambdaIABedrockContingencyPlan: lambda.Function;

    constructor(scope: Construct, id: string, props: AiLambdasProps) {
        super(scope, id);

        // Rekognition Process Lambda
        const lambdaImageProcessRekognitionRole = new iam.Role(this, `lambda-role-process-rekognition-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-process-rekognition-des${props.suffixDeveloper}`,
            description: 'Rol para función lambda para inicializar la deteccion de rostros con rekognition',
            managedPolicies: [
                iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonRekognitionReadOnlyAccess'),
                iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonS3ReadOnlyAccess')
            ]
        });

        const rekognitionPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: [
                "rekognition:DetectFaces",
                "s3:ListBucket",
                "s3:PutObject",
                "s3:GetObject",
                "s3-object-lambda:Get*",
                "s3-object-lambda:List*",
                "ssm:GetParameter",
                "ssm:GetParameters"
            ],
            resources: [
                `arn:aws:s3:::${props.bucketImagesName}`,
                `arn:aws:s3:::${props.bucketImagesName}/*`,
            ]
        });

        lambdaImageProcessRekognitionRole.addToPolicy(rekognitionPolicy);
        lambdaImageProcessRekognitionRole.addToPolicy(props.cloudwatchPolicy);

        this.lambdaProcessRekognition = new lambda.Function(this, `ProcessRekognitionDesHandler${props.suffixDeveloper}`, {
            functionName: `ProcessRekognitionDes${props.suffixDeveloper}`,
            runtime: lambda.Runtime.NODEJS_18_X,
            code: lambda.Code.fromAsset('lambda/rekognition'),
            handler: 'process-image-rekognition.handler',
            role: lambdaImageProcessRekognitionRole,
            environment: {
                BUCKET_IMAGES_NAME: props.bucketImagesName
            }
        });

        // Data Process Lambda
        const awswrangleLayer = lambda.LayerVersion.fromLayerVersionArn(
            this,
            `awsdatawrangler${props.suffixDeveloper}`,
            "arn:aws:lambda:eu-west-1:336392948345:layer:AWSDataWrangler-Python39:5"
        );

        const lambdaProcessDataRole = new iam.Role(this, `lambda-role-process-data-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-process-data-des${props.suffixDeveloper}`,
            description: 'Rol para función lambda que es utilizada para backend',
        });

        const s3DataPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ["s3:ListBucket", "s3:PutObject", "s3:DeleteObject"],
            resources: [
                `arn:aws:s3:::${props.bucketDataName}`,
                `arn:aws:s3:::${props.bucketDataName}/*`
            ]
        });

        const ssmPermission = new iam.PolicyStatement({
            actions: ["ssm:GetParameter", "ssm:GetParameters"],
            effect: iam.Effect.ALLOW,
            resources: ['*'],
        });

        const gluePolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ["glue:GetTable", "glue:CreateTable", "glue:BatchCreatePartition"],
            resources: [
                `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:catalog`,
                `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:database/des`,
                `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:database/des/*`,
                `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:table/des`,
                `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:table/des/*`
            ]
        });

        lambdaProcessDataRole.addToPolicy(s3DataPolicy);
        lambdaProcessDataRole.addToPolicy(gluePolicy);
        lambdaProcessDataRole.addToPolicy(props.cloudwatchPolicy);
        lambdaProcessDataRole.addToPolicy(ssmPermission);

        this.lambdaProcessData = new lambda.Function(this, `ProcessDataDesHandler${props.suffixDeveloper}`, {
            functionName: `ProcessDataDes${props.suffixDeveloper}`,
            runtime: lambda.Runtime.PYTHON_3_9,
            code: lambda.Code.fromAsset('lambda/data'),
            handler: 'lambda_function.lambda_handler',
            role: lambdaProcessDataRole,
            layers: [awswrangleLayer],
            memorySize: 256,
            timeout: cdk.Duration.minutes(1),
            environment: {
                "GLUE_DATABASE": "des",
                "GLUE_TABLE": `data_des${props.suffixDeveloper.replace('-', '_')}`,
                "DESTINATION_BUCKET": props.bucketDataName,
                "DESTINATION_PREFIX": `data_des${props.suffixDeveloper.replace('-', '_')}`
            }
        });

        // Bedrock Lambda
        const lambdaIaBedrockRole = new iam.Role(this, `lambda-role-ia-bedrock-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-ia-bedrock-des${props.suffixDeveloper}`,
            description: 'Rol para función lambda que obtiene las Keys para el proceso de IA.',
        });

        const s3BedrockPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ["s3:ListBucket", "s3:PutObject", "s3:GetObject"],
            resources: [
                `arn:aws:s3:::${props.bucketImagesName}`,
                `arn:aws:s3:::${props.bucketImagesName}/*`,
                `arn:aws:s3:::${props.bucketImagesPublicName}/`,
                `arn:aws:s3:::${props.bucketImagesPublicName}/*`
            ]
        });

        const bedrockPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: ["bedrock:*"],
            resources: ["*"]
        });

        lambdaIaBedrockRole.addToPolicy(props.cloudwatchPolicy);
        lambdaIaBedrockRole.addToPolicy(ssmPermission);
        lambdaIaBedrockRole.addToPolicy(s3BedrockPolicy);
        lambdaIaBedrockRole.addToPolicy(bedrockPolicy);

        const awspillowLayer = lambda.LayerVersion.fromLayerVersionArn(
            this,
            `awsPillow${props.suffixDeveloper}`,
            "arn:aws:lambda:eu-west-1:770693421928:layer:Klayers-p312-Pillow:2"
        );

        this.lambdaIABedrock = new lambda.Function(this, `IaBedrockDesHandler${props.suffixDeveloper}`, {
            functionName: `IaBedrockDes${props.suffixDeveloper}`,
            runtime: lambda.Runtime.PYTHON_3_12,
            code: lambda.Code.fromAsset('lambda/api-process'),
            handler: 'ia_bedrock.lambda_handler',
            role: lambdaIaBedrockRole,
            timeout: cdk.Duration.seconds(80),
            layers: [awspillowLayer],
            environment: {
                "PUBLIC_BUCKET": props.bucketImagesPublicName,
                "REGION_NAME": "DES-2024-IA-BEDROCK-REGION-NAME",
                "IDENTIFY": "DES-2024-IA-BEDROCK-IDENTIFY",
                "PROMT": "DES-2024-IA-BEDROCK-PROMPT"
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });

        // Bedrock Contingency Plan Lambda
        const lambdaIaBedrockContingencyRole = new iam.Role(this, `lambda-role-ia-bedrock-des-handler-contingency-plan${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-ia-bedrock-des-contingency-plan${props.suffixDeveloper}`,
            description: 'Rol para función lambda que obtiene las Keys para el proceso de IA.',
        });

        lambdaIaBedrockContingencyRole.addToPolicy(props.cloudwatchPolicy);
        lambdaIaBedrockContingencyRole.addToPolicy(ssmPermission);
        lambdaIaBedrockContingencyRole.addToPolicy(s3BedrockPolicy);
        lambdaIaBedrockContingencyRole.addToPolicy(bedrockPolicy);

        const awspillowContingencyLayer = lambda.LayerVersion.fromLayerVersionArn(
            this,
            `awsPillowBedrockDesContingencyPlan${props.suffixDeveloper}`,
            "arn:aws:lambda:eu-west-1:770693421928:layer:Klayers-p312-Pillow:2"
        );

        this.lambdaIABedrockContingencyPlan = new lambda.Function(this, `IaBedrockDesContingencyPlanHandler${props.suffixDeveloper}`, {
            functionName: `IaBedrockDesContingencyPlan${props.suffixDeveloper}`,
            runtime: lambda.Runtime.PYTHON_3_12,
            code: lambda.Code.fromAsset('lambda/api-process'),
            handler: 'ia_bedrock_contingency_plan.lambda_handler',
            role: lambdaIaBedrockContingencyRole,
            timeout: cdk.Duration.seconds(80),
            layers: [awspillowContingencyLayer],
            environment: {
                "PUBLIC_BUCKET": props.bucketImagesPublicName,
                "REGION_NAME": "DES-2024-IA-BEDROCK-REGION-NAME",
                "IDENTIFY": "DES-2024-IA-BEDROCK-IDENTIFY",
                "PROMT": "DES-2024-IA-BEDROCK-CONTINGENCY-PLAN-PROMPT"
            },
            logRetention: cdk.aws_logs.RetentionDays.ONE_WEEK
        });
    }
}