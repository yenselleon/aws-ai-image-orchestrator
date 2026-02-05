import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as sfn from 'aws-cdk-lib/aws-stepfunctions';
import * as tasks from 'aws-cdk-lib/aws-stepfunctions-tasks';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cloudwatchActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';

export interface WorkflowConstructProps {
    suffixDeveloper: string;
    lambdaProcessRekognition: lambda.IFunction;
    lambdaProcessData: lambda.IFunction;
    lambdaUpdateRow: lambda.IFunction;
    lambdaIABedrock: lambda.IFunction;
    lambdaIABedrockContingencyPlan: lambda.IFunction;
    lambdaSavePhoto: lambda.IFunction;
    lambdaErrorPhoto: lambda.IFunction;
    lambdaForStatus: lambda.IFunction;
    queue: sqs.IQueue;
    snsFail: sns.ITopic;
    cloudwatchPolicy: iam.PolicyStatement;
}

export class WorkflowConstruct extends Construct {
    public readonly stateMachine: sfn.StateMachine;
    public readonly lambdaExecutionSF: lambda.Function;

    constructor(scope: Construct, id: string, props: WorkflowConstructProps) {
        super(scope, id);

        this.stateMachine = this.createStateMachine(props);
        this.lambdaExecutionSF = this.createLambdaExecutionSF(this.stateMachine, props.queue, props.cloudwatchPolicy, props.suffixDeveloper);
        this.createFailMetric(this.stateMachine, props.snsFail, props.suffixDeveloper);
        this.createEventBridgeSf(this.lambdaExecutionSF, props.suffixDeveloper);
        this.createEventBridgeSocket(props.lambdaForStatus, props.suffixDeveloper);
    }

    private createStateMachine(props: WorkflowConstructProps) {
        const stateMachineRole = new iam.Role(this, `state-machine-role-des-handler${props.suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('states.amazonaws.com'),
            roleName: `statemachine-role-des-handler${props.suffixDeveloper}`,
            managedPolicies: [
                iam.ManagedPolicy.fromAwsManagedPolicyName('AWSLambda_FullAccess')
            ]
        });

        const passRekognitionProcess1 = new sfn.Pass(this, `Agregar datos de paso 1${props.suffixDeveloper}`, {
            result: sfn.Result.fromObject({
                process_id: 1,
                process_description: "Procesando en AWS Rekognition"
            }),
            resultPath: '$.change',
        });

        const updateRekognitionProcess2 = new tasks.LambdaInvoke(this, `Actualizar registro a id 1${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaUpdateRow,
            inputPath: "$",
            outputPath: "$",
            resultPath: "$",
        });

        const applyRekognitionProcess3 = new tasks.LambdaInvoke(this, `Procesando imagen${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaProcessRekognition,
            inputPath: "$.Payload",
            outputPath: "$.Payload.body",
            resultPath: "$",
        });

        const choiceRekognitionProcess4 = new sfn.Choice(this, `¿Rekognition detectó personas${props.suffixDeveloper}?`);


        const waitRekognitionProcess4 = new sfn.Wait(this, `Espera Rekognition${props.suffixDeveloper}`, {
            time: sfn.WaitTime.duration(cdk.Duration.seconds(5))
        });

        choiceRekognitionProcess4.when(sfn.Condition.numberGreaterThan('$.persons_number', 0), waitRekognitionProcess4);

        const applyErrorPhotoProcess4 = new tasks.LambdaInvoke(this, `Notificar error en foto${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaErrorPhoto,
            inputPath: "$",
            outputPath: "$",
            resultPath: "$",
        });
        choiceRekognitionProcess4.otherwise(applyErrorPhotoProcess4);

        const passAnalyticsProcess5 = new sfn.Pass(this, `Agregar datos de paso 2${props.suffixDeveloper}`, {
            result: sfn.Result.fromObject({
                process_id: 2,
                process_description: "Subiendo datos a DB analítica"
            }),
            resultPath: '$.change',
        });

        const updateAnalyticsProcess6 = new tasks.LambdaInvoke(this, `Actualizar registro a id 2${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaUpdateRow,
            inputPath: "$",
            outputPath: "$",
            resultPath: "$",
        });

        const applyAnalyticsProcess7 = new tasks.LambdaInvoke(this, `Procesando datos${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaProcessData,
            inputPath: "$.Payload",
            outputPath: "$.Payload.body",
            resultPath: "$",
        });

        const waitConvertImage8 = new sfn.Wait(this, `Espera datos${props.suffixDeveloper}`, {
            time: sfn.WaitTime.duration(cdk.Duration.seconds(5))
        });

        const passImageIaProcess9 = new sfn.Pass(this, `Agregar datos de paso 3${props.suffixDeveloper}`, {
            result: sfn.Result.fromObject({
                process_id: 3,
                process_description: "Generando super heroe"
            }),
            resultPath: '$.change',
        });

        const updateAnalyticsProcess10 = new tasks.LambdaInvoke(this, `Actualizar registro a id 3${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaUpdateRow,
            inputPath: "$",
            outputPath: "$",
            resultPath: "$",
        });



        const applyIA1Process11 = new tasks.LambdaInvoke(this, `Inicio procesamiento imagen por IA Bedrock${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaIABedrock,
            inputPath: "$.Payload",
            outputPath: "$",
            resultPath: "$",
        });


        applyIA1Process11.addRetry({
            backoffRate: 4,
            maxAttempts: 2,
            maxDelay: cdk.Duration.seconds(5),
            jitterStrategy: sfn.JitterType.FULL,
        })

        const choiceIa1Process12 = new sfn.Choice(this, `¿Error en procesamiento de imagen por Bedrock IA${props.suffixDeveloper}?`);

        const applyIAContingencyPlanProcess11 = new tasks.LambdaInvoke(this, `Inicio procesamiento imagen por IA Bedrock Contingecy Plan${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaIABedrockContingencyPlan,
            inputPath: "$.Payload",
            outputPath: "$",
            resultPath: "$",
        });


        const Fail = new sfn.Fail(this, `fail-${props.suffixDeveloper}`, {
            error: 'WorkflowFailure',
            cause: "Something went wrong",
        });

        choiceIa1Process12.otherwise(applyIAContingencyPlanProcess11);


        const choiceIa4Process20 = new sfn.Choice(this, `¿Esta lista la imagen${props.suffixDeveloper}?`);

        const passSaveImageProcess22_1 = new sfn.Pass(this, `Filtrar Body paso 4${props.suffixDeveloper}`, {
            outputPath: "$.Payload.body",
        });

        applyIAContingencyPlanProcess11.next(passSaveImageProcess22_1); //Descomentar para ciclo infinito

        choiceIa1Process12.when(sfn.Condition.numberEquals('$.Payload.statusCode', 200), passSaveImageProcess22_1);

        choiceIa4Process20.otherwise(passSaveImageProcess22_1);

        const passSaveImageProcess22_2 = new sfn.Pass(this, `Agregar datos de paso 4${props.suffixDeveloper}`, {
            result: sfn.Result.fromObject({
                process_id: 4,
                process_description: "Enviendo imagen de super heroe"
            }),
            resultPath: '$.change',
        });
        passSaveImageProcess22_1.next(passSaveImageProcess22_2);

        const updateSaveImageProcess23 = new tasks.LambdaInvoke(this, `Actualizar registro a id 4${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaUpdateRow,
            inputPath: "$",
            outputPath: "$",
            resultPath: "$",
        });
        passSaveImageProcess22_2.next(updateSaveImageProcess23);

        const SavePhotoProcess22 = new tasks.LambdaInvoke(this, `Proceso Save images${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaSavePhoto,
            inputPath: "$.Payload",
            resultPath: "$",
        });
        updateSaveImageProcess23.next(SavePhotoProcess22);

        const passFinishProcess23_1 = new sfn.Pass(this, `Filtrar Body paso 5${props.suffixDeveloper}`, {
            outputPath: "$.Payload",
        });
        SavePhotoProcess22.next(passFinishProcess23_1);

        const passFinishProcess23 = new sfn.Pass(this, `Agregar datos de paso 5${props.suffixDeveloper}`, {
            result: sfn.Result.fromObject({
                process_id: 5,
                process_description: "Finalizado"
            }),
            resultPath: '$.change',
        });
        passFinishProcess23_1.next(passFinishProcess23);

        const updateFinishProcess24 = new tasks.LambdaInvoke(this, `Actualizar registro a id 5${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaUpdateRow,
            inputPath: "$",
            outputPath: "$",
            resultPath: "$",
        });
        passFinishProcess23.next(updateFinishProcess24);

        const executeSocket = new tasks.LambdaInvoke(this, `Ejecutar Socket${props.suffixDeveloper}`, {
            lambdaFunction: props.lambdaForStatus,
            inputPath: "$",
            outputPath: "$",
            resultPath: "$",
        });
        updateFinishProcess24.next(executeSocket);

        waitRekognitionProcess4
            .next(passAnalyticsProcess5)
            .next(updateAnalyticsProcess6)
            .next(applyAnalyticsProcess7)
            .next(waitConvertImage8)
            .next(passImageIaProcess9)
            .next(updateAnalyticsProcess10)
            .next(applyIA1Process11)
            .next(choiceIa1Process12)


        return new sfn.StateMachine(this, `state-machine-des${props.suffixDeveloper}`, {
            stateMachineType: sfn.StateMachineType.STANDARD,
            stateMachineName: `state-machine-des${props.suffixDeveloper}`,
            role: stateMachineRole,
            definition: passRekognitionProcess1
                .next(updateRekognitionProcess2)
                .next(applyRekognitionProcess3)
                .next(choiceRekognitionProcess4)
        });
    }

    private createLambdaExecutionSF(stepFunction: sfn.StateMachine, queue: sqs.IQueue, cloudwatchPolicy: iam.PolicyStatement, suffixDeveloper: string) {
        const lambdaExecutionSFRole = new iam.Role(this, `lambda-role-execution-sf-des-handler${suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: `lambda-role-execution-sf-des${suffixDeveloper}`,
            description: 'Rol para función lambda que ejecuta step function',
        });

        const stateMachineExecutionPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: [
                "states:*"
            ],
            resources: [
                `${stepFunction.stateMachineArn}`
            ]
        });

        const sqsPolicy = new iam.PolicyStatement({
            effect: iam.Effect.ALLOW,
            actions: [
                "sqs:*"
            ],
            resources: [
                `${queue.queueArn}`
            ]
        });


        lambdaExecutionSFRole.addToPolicy(stateMachineExecutionPolicy);
        lambdaExecutionSFRole.addToPolicy(sqsPolicy)
        lambdaExecutionSFRole.addToPolicy(cloudwatchPolicy);


        const lambdaExecute = new lambda.Function(this, `StepFunctionExecutionDesHandler${suffixDeveloper}`, {
            functionName: `StepFunctionExecutionDes${suffixDeveloper}`,
            runtime: lambda.Runtime.PYTHON_3_9,
            code: lambda.Code.fromAsset('lambda/stepfunction'),
            handler: 'execution_eb.lambda_handler',
            role: lambdaExecutionSFRole,
            timeout: cdk.Duration.seconds(60),
            environment: {
                "ARN_STEP_FUNCTION": stepFunction.stateMachineArn,
                "QUEUE_URL": queue.queueUrl
            }
        });

        return lambdaExecute;
    }

    private createFailMetric(StepFunction: sfn.StateMachine, snsFail: sns.ITopic, suffixDeveloper: string) {
        const alarm = new cloudwatch.Alarm(this, `StepFunctionDesFailAlarm${suffixDeveloper}`, {
            metric: StepFunction.metricFailed(),
            alarmName: `StepFunctionDesFailAlarm${suffixDeveloper}`,
            threshold: 1,
            evaluationPeriods: 1,
            comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
            alarmDescription: 'La Step Function ha tenido ejecuciones fallidas',
        });
        alarm.addAlarmAction(new cloudwatchActions.SnsAction(snsFail));
    }

    private createEventBridgeSf(lambda: lambda.IFunction, suffixDeveloper: string) {
        const rule = new events.Rule(
            this,
            `des-EventBridgeSf${suffixDeveloper}`, {
            ruleName: `des-EventBridgeSf${suffixDeveloper}`,
            enabled: true,
            schedule: events.Schedule.cron({ minute: '*' }),
            description: `Regla encargada de inicializar el proceso cada minuto`
        });
        rule.addTarget(new targets.LambdaFunction(lambda, { event: events.RuleTargetInput.fromObject({}) }));
    }

    private createEventBridgeSocket(lambda: lambda.IFunction, suffixDeveloper: string) {
        const rule = new events.Rule(
            this,
            `des-EventBridgeSocket${suffixDeveloper}`, {
            ruleName: `des-EventBridgeSocket${suffixDeveloper}`,
            enabled: true,
            schedule: events.Schedule.cron({ minute: '*/5' }),
            description: `Regla encargada de inicializar el proceso cada minuto`
        });
        rule.addTarget(new targets.LambdaFunction(lambda, { event: events.RuleTargetInput.fromObject({}) }));
    }
}