"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowConstruct = void 0;
const constructs_1 = require("constructs");
const cdk = require("aws-cdk-lib");
const lambda = require("aws-cdk-lib/aws-lambda");
const iam = require("aws-cdk-lib/aws-iam");
const sfn = require("aws-cdk-lib/aws-stepfunctions");
const tasks = require("aws-cdk-lib/aws-stepfunctions-tasks");
const cloudwatch = require("aws-cdk-lib/aws-cloudwatch");
const cloudwatchActions = require("aws-cdk-lib/aws-cloudwatch-actions");
const events = require("aws-cdk-lib/aws-events");
const targets = require("aws-cdk-lib/aws-events-targets");
class WorkflowConstruct extends constructs_1.Construct {
    constructor(scope, id, props) {
        super(scope, id);
        this.stateMachine = this.createStateMachine(props);
        this.lambdaExecutionSF = this.createLambdaExecutionSF(this.stateMachine, props.queue, props.cloudwatchPolicy, props.suffixDeveloper);
        this.createFailMetric(this.stateMachine, props.snsFail, props.suffixDeveloper);
        this.createEventBridgeSf(this.lambdaExecutionSF, props.suffixDeveloper);
        this.createEventBridgeSocket(props.lambdaForStatus, props.suffixDeveloper);
    }
    createStateMachine(props) {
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
        });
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
            .next(choiceIa1Process12);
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
    createLambdaExecutionSF(stepFunction, queue, cloudwatchPolicy, suffixDeveloper) {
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
        lambdaExecutionSFRole.addToPolicy(sqsPolicy);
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
    createFailMetric(StepFunction, snsFail, suffixDeveloper) {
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
    createEventBridgeSf(lambda, suffixDeveloper) {
        const rule = new events.Rule(this, `des-EventBridgeSf${suffixDeveloper}`, {
            ruleName: `des-EventBridgeSf${suffixDeveloper}`,
            enabled: true,
            schedule: events.Schedule.cron({ minute: '*' }),
            description: `Regla encargada de inicializar el proceso cada minuto`
        });
        rule.addTarget(new targets.LambdaFunction(lambda, { event: events.RuleTargetInput.fromObject({}) }));
    }
    createEventBridgeSocket(lambda, suffixDeveloper) {
        const rule = new events.Rule(this, `des-EventBridgeSocket${suffixDeveloper}`, {
            ruleName: `des-EventBridgeSocket${suffixDeveloper}`,
            enabled: true,
            schedule: events.Schedule.cron({ minute: '*/5' }),
            description: `Regla encargada de inicializar el proceso cada minuto`
        });
        rule.addTarget(new targets.LambdaFunction(lambda, { event: events.RuleTargetInput.fromObject({}) }));
    }
}
exports.WorkflowConstruct = WorkflowConstruct;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiV29ya2Zsb3dDb25zdHJ1Y3QuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyJXb3JrZmxvd0NvbnN0cnVjdC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFBQSwyQ0FBdUM7QUFDdkMsbUNBQW1DO0FBQ25DLGlEQUFpRDtBQUdqRCwyQ0FBMkM7QUFDM0MscURBQXFEO0FBQ3JELDZEQUE2RDtBQUM3RCx5REFBeUQ7QUFDekQsd0VBQXdFO0FBQ3hFLGlEQUFpRDtBQUNqRCwwREFBMEQ7QUFpQjFELE1BQWEsaUJBQWtCLFNBQVEsc0JBQVM7SUFJNUMsWUFBWSxLQUFnQixFQUFFLEVBQVUsRUFBRSxLQUE2QjtRQUNuRSxLQUFLLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1FBRWpCLElBQUksQ0FBQyxZQUFZLEdBQUcsSUFBSSxDQUFDLGtCQUFrQixDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQ25ELElBQUksQ0FBQyxpQkFBaUIsR0FBRyxJQUFJLENBQUMsdUJBQXVCLENBQUMsSUFBSSxDQUFDLFlBQVksRUFBRSxLQUFLLENBQUMsS0FBSyxFQUFFLEtBQUssQ0FBQyxnQkFBZ0IsRUFBRSxLQUFLLENBQUMsZUFBZSxDQUFDLENBQUM7UUFDckksSUFBSSxDQUFDLGdCQUFnQixDQUFDLElBQUksQ0FBQyxZQUFZLEVBQUUsS0FBSyxDQUFDLE9BQU8sRUFBRSxLQUFLLENBQUMsZUFBZSxDQUFDLENBQUM7UUFDL0UsSUFBSSxDQUFDLG1CQUFtQixDQUFDLElBQUksQ0FBQyxpQkFBaUIsRUFBRSxLQUFLLENBQUMsZUFBZSxDQUFDLENBQUM7UUFDeEUsSUFBSSxDQUFDLHVCQUF1QixDQUFDLEtBQUssQ0FBQyxlQUFlLEVBQUUsS0FBSyxDQUFDLGVBQWUsQ0FBQyxDQUFDO0lBQy9FLENBQUM7SUFFTyxrQkFBa0IsQ0FBQyxLQUE2QjtRQUNwRCxNQUFNLGdCQUFnQixHQUFHLElBQUksR0FBRyxDQUFDLElBQUksQ0FBQyxJQUFJLEVBQUUsaUNBQWlDLEtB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QUUsQ0FBQztZQUMvQyxXQUFXLEVBQUUsdURBQXVEO1NBQ3ZFLENBQUMsQ0FBQztRQUNILElBQUksQ0FBQyxTQUFTLENBQUMsSUFBSSxPQUFPLENBQUMsY0FBYyxDQUFDLE1BQU0sRUFBRSxFQUFFLEtBQUssRUFBRSxNQUFNLENBQUMsZUFBZSxDQUFDLFVBQVUsQ0FBQyxFQUFFLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQztJQUN6RyxDQUFDO0lBRU8sdUJBQXVCLENBQUMsTUFBd0IsRUFBRSxlQUF1QjtRQUM3RSxNQUFNLElBQUksR0FBRyxJQUFJLE1BQU0sQ0FBQyxJQUFJLENBQ3hCLElBQUksRUFDSix3QkFBd0IsZUFBZSxFQUFFLEVBQUU7WUFDM0MsUUFBUSxFQUFFLHdCQUF3QixlQUFlLEVBQUU7WUFDbkQsT0FBTyxFQUFFLElBQUk7WUFDYixRQUFRLEVBQUUsTUFBTSxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsRUFBRSxNQUFNLEVBQUUsS0FBSyxFQUFFLENBQUM7WUFDakQsV0FBVyxFQUFFLHVEQUF1RDtTQUN2RSxDQUFDLENBQUM7UUFDSCxJQUFJLENBQUMsU0FBUyxDQUFDLElBQUksT0FBTyxDQUFDLGNBQWMsQ0FBQyxNQUFNLEVBQUUsRUFBRSxLQUFLLEVBQUUsTUFBTSxDQUFDLGVBQWUsQ0FBQyxVQUFVLENBQUMsRUFBRSxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDekcsQ0FBQztDQUNKO0FBdFRELDhDQXNUQyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IENvbnN0cnVjdCB9IGZyb20gJ2NvbnN0cnVjdHMnO1xuaW1wb3J0ICogYXMgY2RrIGZyb20gJ2F3cy1jZGstbGliJztcbmltcG9ydCAqIGFzIGxhbWJkYSBmcm9tICdhd3MtY2RrLWxpYi9hd3MtbGFtYmRhJztcbmltcG9ydCAqIGFzIHNxcyBmcm9tICdhd3MtY2RrLWxpYi9hd3Mtc3FzJztcbmltcG9ydCAqIGFzIHNucyBmcm9tICdhd3MtY2RrLWxpYi9hd3Mtc25zJztcbmltcG9ydCAqIGFzIGlhbSBmcm9tICdhd3MtY2RrLWxpYi9hd3MtaWFtJztcbmltcG9ydCAqIGFzIHNmbiBmcm9tICdhd3MtY2RrLWxpYi9hd3Mtc3RlcGZ1bmN0aW9ucyc7XG5pbXBvcnQgKiBhcyB0YXNrcyBmcm9tICdhd3MtY2RrLWxpYi9hd3Mtc3RlcGZ1bmN0aW9ucy10YXNrcyc7XG5pbXBvcnQgKiBhcyBjbG91ZHdhdGNoIGZyb20gJ2F3cy1jZGstbGliL2F3cy1jbG91ZHdhdGNoJztcbmltcG9ydCAqIGFzIGNsb3Vkd2F0Y2hBY3Rpb25zIGZyb20gJ2F3cy1jZGstbGliL2F3cy1jbG91ZHdhdGNoLWFjdGlvbnMnO1xuaW1wb3J0ICogYXMgZXZlbnRzIGZyb20gJ2F3cy1jZGstbGliL2F3cy1ldmVudHMnO1xuaW1wb3J0ICogYXMgdGFyZ2V0cyBmcm9tICdhd3MtY2RrLWxpYi9hd3MtZXZlbnRzLXRhcmdldHMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdvcmtmbG93Q29uc3RydWN0UHJvcHMge1xuICAgIHN1ZmZpeERldmVsb3Blcjogc3RyaW5nO1xuICAgIGxhbWJkYVByb2Nlc3NSZWtvZ25pdGlvbjogbGFtYmRhLklGdW5jdGlvbjtcbiAgICBsYW1iZGFQcm9jZXNzRGF0YTogbGFtYmRhLklGdW5jdGlvbjtcbiAgICBsYW1iZGFVcGRhdGVSb3c6IGxhbWJkYS5JRnVuY3Rpb247XG4gICAgbGFtYmRhSUFCZWRyb2NrOiBsYW1iZGEuSUZ1bmN0aW9uO1xuICAgIGxhbWJkYUlBQmVkcm9ja0NvbnRpbmdlbmN5UGxhbjogbGFtYmRhLklGdW5jdGlvbjtcbiAgICBsYW1iZGFTYXZlUGhvdG86IGxhbWJkYS5JRnVuY3Rpb247XG4gICAgbGFtYmRhRXJyb3JQaG90bzogbGFtYmRhLklGdW5jdGlvbjtcbiAgICBsYW1iZGFGb3JTdGF0dXM6IGxhbWJkYS5JRnVuY3Rpb247XG4gICAgcXVldWU6IHNxcy5JUXVldWU7XG4gICAgc25zRmFpbDogc25zLklUb3BpYztcbiAgICBjbG91ZHdhdGNoUG9saWN5OiBpYW0uUG9saWN5U3RhdGVtZW50O1xufVxuXG5leHBvcnQgY2xhc3MgV29ya2Zsb3dDb25zdHJ1Y3QgZXh0ZW5kcyBDb25zdHJ1Y3Qge1xuICAgIHB1YmxpYyByZWFkb25seSBzdGF0ZU1hY2hpbmU6IHNmbi5TdGF0ZU1hY2hpbmU7XG4gICAgcHVibGljIHJlYWRvbmx5IGxhbWJkYUV4ZWN1dGlvblNGOiBsYW1iZGEuRnVuY3Rpb247XG5cbiAgICBjb25zdHJ1Y3RvcihzY29wZTogQ29uc3RydWN0LCBpZDogc3RyaW5nLCBwcm9wczogV29ya2Zsb3dDb25zdHJ1Y3RQcm9wcykge1xuICAgICAgICBzdXBlcihzY29wZSwgaWQpO1xuXG4gICAgICAgIHRoaXMuc3RhdGVNYWNoaW5lID0gdGhpcy5jcmVhdGVTdGF0ZU1hY2hpbmUocHJvcHMpO1xuICAgICAgICB0aGlzLmxhbWJkYUV4ZWN1dGlvblNGID0gdGhpcy5jcmVhdGVMYW1iZGFFeGVjdXRpb25TRih0aGlzLnN0YXRlTWFjaGluZSwgcHJvcHMucXVldWUsIHByb3BzLmNsb3Vkd2F0Y2hQb2xpY3ksIHByb3BzLnN1ZmZpeERldmVsb3Blcik7XG4gICAgICAgIHRoaXMuY3JlYXRlRmFpbE1ldHJpYyh0aGlzLnN0YXRlTWFjaGluZSwgcHJvcHMuc25zRmFpbCwgcHJvcHMuc3VmZml4RGV2ZWxvcGVyKTtcbiAgICAgICAgdGhpcy5jcmVhdGVFdmVudEJyaWRnZVNmKHRoaXMubGFtYmRhRXhlY3V0aW9uU0YsIHByb3BzLnN1ZmZpeERldmVsb3Blcik7XG4gICAgICAgIHRoaXMuY3JlYXRlRXZlbnRCcmlkZ2VTb2NrZXQocHJvcHMubGFtYmRhRm9yU3RhdHVzLCBwcm9wcy5zdWZmaXhEZXZlbG9wZXIpO1xuICAgIH1cblxuICAgIHByaXZhdGUgY3JlYXRlU3RhdGVNYWNoaW5lKHByb3BzOiBXb3JrZmxvd0NvbnN0cnVjdFByb3BzKSB7XG4gICAgICAgIGNvbnN0IHN0YXRlTWFjaGluZVJvbGUgPSBuZXcgaWFtLlJvbGUodGhpcywgYHN0YXRlLW1hY2hpbmUtcm9sZS1kZXMtaGFuZGxlciR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIGFzc3VtZWRCeTogbmV3IGlhbS5TZXJ2aWNlUHJpbmNpcGFsKCdzdGF0ZXMuYW1hem9uYXdzLmNvbScpLFxuICAgICAgICAgICAgcm9sZU5hbWU6IGBzdGF0ZW1hY2hpbmUtcm9sZS1kZXMtaGFuZGxlciR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsXG4gICAgICAgICAgICBtYW5hZ2VkUG9saWNpZXM6IFtcbiAgICAgICAgICAgICAgICBpYW0uTWFuYWdlZFBvbGljeS5mcm9tQXdzTWFuYWdlZFBvbGljeU5hbWUoJ0FXU0xhbWJkYV9GdWxsQWNjZXNzJylcbiAgICAgICAgICAgIF1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgY29uc3QgcGFzc1Jla29nbml0aW9uUHJvY2VzczEgPSBuZXcgc2ZuLlBhc3ModGhpcywgYEFncmVnYXIgZGF0b3MgZGUgcGFzbyAxJHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgcmVzdWx0OiBzZm4uUmVzdWx0LmZyb21PYmplY3Qoe1xuICAgICAgICAgICAgICAgIHByb2Nlc3NfaWQ6IDEsXG4gICAgICAgICAgICAgICAgcHJvY2Vzc19kZXNjcmlwdGlvbjogXCJQcm9jZXNhbmRvIGVuIEFXUyBSZWtvZ25pdGlvblwiXG4gICAgICAgICAgICB9KSxcbiAgICAgICAgICAgIHJlc3VsdFBhdGg6ICckLmNoYW5nZScsXG4gICAgICAgIH0pO1xuXG4gICAgICAgIGNvbnN0IHVwZGF0ZVJla29nbml0aW9uUHJvY2VzczIgPSBuZXcgdGFza3MuTGFtYmRhSW52b2tlKHRoaXMsIGBBY3R1YWxpemFyIHJlZ2lzdHJvIGEgaWQgMSR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIGxhbWJkYUZ1bmN0aW9uOiBwcm9wcy5sYW1iZGFVcGRhdGVSb3csXG4gICAgICAgICAgICBpbnB1dFBhdGg6IFwiJFwiLFxuICAgICAgICAgICAgb3V0cHV0UGF0aDogXCIkXCIsXG4gICAgICAgICAgICByZXN1bHRQYXRoOiBcIiRcIixcbiAgICAgICAgfSk7XG5cbiAgICAgICAgY29uc3QgYXBwbHlSZWtvZ25pdGlvblByb2Nlc3MzID0gbmV3IHRhc2tzLkxhbWJkYUludm9rZSh0aGlzLCBgUHJvY2VzYW5kbyBpbWFnZW4ke3Byb3BzLnN1ZmZpeERldmVsb3Blcn1gLCB7XG4gICAgICAgICAgICBsYW1iZGFGdW5jdGlvbjogcHJvcHMubGFtYmRhUHJvY2Vzc1Jla29nbml0aW9uLFxuICAgICAgICAgICAgaW5wdXRQYXRoOiBcIiQuUGF5bG9hZFwiLFxuICAgICAgICAgICAgb3V0cHV0UGF0aDogXCIkLlBheWxvYWQuYm9keVwiLFxuICAgICAgICAgICAgcmVzdWx0UGF0aDogXCIkXCIsXG4gICAgICAgIH0pO1xuXG4gICAgICAgIGNvbnN0IGNob2ljZVJla29nbml0aW9uUHJvY2VzczQgPSBuZXcgc2ZuLkNob2ljZSh0aGlzLCBgwr9SZWtvZ25pdGlvbiBkZXRlY3TDsyBwZXJzb25hcyR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfT9gKTtcblxuXG4gICAgICAgIGNvbnN0IHdhaXRSZWtvZ25pdGlvblByb2Nlc3M0ID0gbmV3IHNmbi5XYWl0KHRoaXMsIGBFc3BlcmEgUmVrb2duaXRpb24ke3Byb3BzLnN1ZmZpeERldmVsb3Blcn1gLCB7XG4gICAgICAgICAgICB0aW1lOiBzZm4uV2FpdFRpbWUuZHVyYXRpb24oY2RrLkR1cmF0aW9uLnNlY29uZHMoNSkpXG4gICAgICAgIH0pO1xuXG4gICAgICAgIGNob2ljZVJla29nbml0aW9uUHJvY2VzczQud2hlbihzZm4uQ29uZGl0aW9uLm51bWJlckdyZWF0ZXJUaGFuKCckLnBlcnNvbnNfbnVtYmVyJywgMCksIHdhaXRSZWtvZ25pdGlvblByb2Nlc3M0KTtcblxuICAgICAgICBjb25zdCBhcHBseUVycm9yUGhvdG9Qcm9jZXNzNCA9IG5ldyB0YXNrcy5MYW1iZGFJbnZva2UodGhpcywgYE5vdGlmaWNhciBlcnJvciBlbiBmb3RvJHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgbGFtYmRhRnVuY3Rpb246IHByb3BzLmxhbWJkYUVycm9yUGhvdG8sXG4gICAgICAgICAgICBpbnB1dFBhdGg6IFwiJFwiLFxuICAgICAgICAgICAgb3V0cHV0UGF0aDogXCIkXCIsXG4gICAgICAgICAgICByZXN1bHRQYXRoOiBcIiRcIixcbiAgICAgICAgfSk7XG4gICAgICAgIGNob2ljZVJla29nbml0aW9uUHJvY2VzczQub3RoZXJ3aXNlKGFwcGx5RXJyb3JQaG90b1Byb2Nlc3M0KTtcblxuICAgICAgICBjb25zdCBwYXNzQW5hbHl0aWNzUHJvY2VzczUgPSBuZXcgc2ZuLlBhc3ModGhpcywgYEFncmVnYXIgZGF0b3MgZGUgcGFzbyAyJHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgcmVzdWx0OiBzZm4uUmVzdWx0LmZyb21PYmplY3Qoe1xuICAgICAgICAgICAgICAgIHByb2Nlc3NfaWQ6IDIsXG4gICAgICAgICAgICAgICAgcHJvY2Vzc19kZXNjcmlwdGlvbjogXCJTdWJpZW5kbyBkYXRvcyBhIERCIGFuYWzDrXRpY2FcIlxuICAgICAgICAgICAgfSksXG4gICAgICAgICAgICByZXN1bHRQYXRoOiAnJC5jaGFuZ2UnLFxuICAgICAgICB9KTtcblxuICAgICAgICBjb25zdCB1cGRhdGVBbmFseXRpY3NQcm9jZXNzNiA9IG5ldyB0YXNrcy5MYW1iZGFJbnZva2UodGhpcywgYEFjdHVhbGl6YXIgcmVnaXN0cm8gYSBpZCAyJHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgbGFtYmRhRnVuY3Rpb246IHByb3BzLmxhbWJkYVVwZGF0ZVJvdyxcbiAgICAgICAgICAgIGlucHV0UGF0aDogXCIkXCIsXG4gICAgICAgICAgICBvdXRwdXRQYXRoOiBcIiRcIixcbiAgICAgICAgICAgIHJlc3VsdFBhdGg6IFwiJFwiLFxuICAgICAgICB9KTtcblxuICAgICAgICBjb25zdCBhcHBseUFuYWx5dGljc1Byb2Nlc3M3ID0gbmV3IHRhc2tzLkxhbWJkYUludm9rZSh0aGlzLCBgUHJvY2VzYW5kbyBkYXRvcyR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIGxhbWJkYUZ1bmN0aW9uOiBwcm9wcy5sYW1iZGFQcm9jZXNzRGF0YSxcbiAgICAgICAgICAgIGlucHV0UGF0aDogXCIkLlBheWxvYWRcIixcbiAgICAgICAgICAgIG91dHB1dFBhdGg6IFwiJC5QYXlsb2FkLmJvZHlcIixcbiAgICAgICAgICAgIHJlc3VsdFBhdGg6IFwiJFwiLFxuICAgICAgICB9KTtcblxuICAgICAgICBjb25zdCB3YWl0Q29udmVydEltYWdlOCA9IG5ldyBzZm4uV2FpdCh0aGlzLCBgRXNwZXJhIGRhdG9zJHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgdGltZTogc2ZuLldhaXRUaW1lLmR1cmF0aW9uKGNkay5EdXJhdGlvbi5zZWNvbmRzKDUpKVxuICAgICAgICB9KTtcblxuICAgICAgICBjb25zdCBwYXNzSW1hZ2VJYVByb2Nlc3M5ID0gbmV3IHNmbi5QYXNzKHRoaXMsIGBBZ3JlZ2FyIGRhdG9zIGRlIHBhc28gMyR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIHJlc3VsdDogc2ZuLlJlc3VsdC5mcm9tT2JqZWN0KHtcbiAgICAgICAgICAgICAgICBwcm9jZXNzX2lkOiAzLFxuICAgICAgICAgICAgICAgIHByb2Nlc3NfZGVzY3JpcHRpb246IFwiR2VuZXJhbmRvIHN1cGVyIGhlcm9lXCJcbiAgICAgICAgICAgIH0pLFxuICAgICAgICAgICAgcmVzdWx0UGF0aDogJyQuY2hhbmdlJyxcbiAgICAgICAgfSk7XG5cbiAgICAgICAgY29uc3QgdXBkYXRlQW5hbHl0aWNzUHJvY2VzczEwID0gbmV3IHRhc2tzLkxhbWJkYUludm9rZSh0aGlzLCBgQWN0dWFsaXphciByZWdpc3RybyBhIGlkIDMke3Byb3BzLnN1ZmZpeERldmVsb3Blcn1gLCB7XG4gICAgICAgICAgICBsYW1iZGFGdW5jdGlvbjogcHJvcHMubGFtYmRhVXBkYXRlUm93LFxuICAgICAgICAgICAgaW5wdXRQYXRoOiBcIiRcIixcbiAgICAgICAgICAgIG91dHB1dFBhdGg6IFwiJFwiLFxuICAgICAgICAgICAgcmVzdWx0UGF0aDogXCIkXCIsXG4gICAgICAgIH0pO1xuXG5cblxuICAgICAgICBjb25zdCBhcHBseUlBMVByb2Nlc3MxMSA9IG5ldyB0YXNrcy5MYW1iZGFJbnZva2UodGhpcywgYEluaWNpbyBwcm9jZXNhbWllbnRvIGltYWdlbiBwb3IgSUEgQmVkcm9jayR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIGxhbWJkYUZ1bmN0aW9uOiBwcm9wcy5sYW1iZGFJQUJlZHJvY2ssXG4gICAgICAgICAgICBpbnB1dFBhdGg6IFwiJC5QYXlsb2FkXCIsXG4gICAgICAgICAgICBvdXRwdXRQYXRoOiBcIiRcIixcbiAgICAgICAgICAgIHJlc3VsdFBhdGg6IFwiJFwiLFxuICAgICAgICB9KTtcblxuXG4gICAgICAgIGFwcGx5SUExUHJvY2VzczExLmFkZFJldHJ5KHtcbiAgICAgICAgICAgIGJhY2tvZmZSYXRlOiA0LFxuICAgICAgICAgICAgbWF4QXR0ZW1wdHM6IDIsXG4gICAgICAgICAgICBtYXhEZWxheTogY2RrLkR1cmF0aW9uLnNlY29uZHMoNSksXG4gICAgICAgICAgICBqaXR0ZXJTdHJhdGVneTogc2ZuLkppdHRlclR5cGUuRlVMTCxcbiAgICAgICAgfSlcblxuICAgICAgICBjb25zdCBjaG9pY2VJYTFQcm9jZXNzMTIgPSBuZXcgc2ZuLkNob2ljZSh0aGlzLCBgwr9FcnJvciBlbiBwcm9jZXNhbWllbnRvIGRlIGltYWdlbiBwb3IgQmVkcm9jayBJQSR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfT9gKTtcblxuICAgICAgICBjb25zdCBhcHBseUlBQ29udGluZ2VuY3lQbGFuUHJvY2VzczExID0gbmV3IHRhc2tzLkxhbWJkYUludm9rZSh0aGlzLCBgSW5pY2lvIHByb2Nlc2FtaWVudG8gaW1hZ2VuIHBvciBJQSBCZWRyb2NrIENvbnRpbmdlY3kgUGxhbiR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIGxhbWJkYUZ1bmN0aW9uOiBwcm9wcy5sYW1iZGFJQUJlZHJvY2tDb250aW5nZW5jeVBsYW4sXG4gICAgICAgICAgICBpbnB1dFBhdGg6IFwiJC5QYXlsb2FkXCIsXG4gICAgICAgICAgICBvdXRwdXRQYXRoOiBcIiRcIixcbiAgICAgICAgICAgIHJlc3VsdFBhdGg6IFwiJFwiLFxuICAgICAgICB9KTtcblxuXG4gICAgICAgIGNvbnN0IEZhaWwgPSBuZXcgc2ZuLkZhaWwodGhpcywgYGZhaWwtJHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgZXJyb3I6ICdXb3JrZmxvd0ZhaWx1cmUnLFxuICAgICAgICAgICAgY2F1c2U6IFwiU29tZXRoaW5nIHdlbnQgd3JvbmdcIixcbiAgICAgICAgfSk7XG5cbiAgICAgICAgY2hvaWNlSWExUHJvY2VzczEyLm90aGVyd2lzZShhcHBseUlBQ29udGluZ2VuY3lQbGFuUHJvY2VzczExKTtcblxuXG4gICAgICAgIGNvbnN0IGNob2ljZUlhNFByb2Nlc3MyMCA9IG5ldyBzZm4uQ2hvaWNlKHRoaXMsIGDCv0VzdGEgbGlzdGEgbGEgaW1hZ2VuJHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9P2ApO1xuXG4gICAgICAgIGNvbnN0IHBhc3NTYXZlSW1hZ2VQcm9jZXNzMjJfMSA9IG5ldyBzZm4uUGFzcyh0aGlzLCBgRmlsdHJhciBCb2R5IHBhc28gNCR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIG91dHB1dFBhdGg6IFwiJC5QYXlsb2FkLmJvZHlcIixcbiAgICAgICAgfSk7XG5cbiAgICAgICAgYXBwbHlJQUNvbnRpbmdlbmN5UGxhblByb2Nlc3MxMS5uZXh0KHBhc3NTYXZlSW1hZ2VQcm9jZXNzMjJfMSk7IC8vRGVzY29tZW50YXIgcGFyYSBjaWNsbyBpbmZpbml0b1xuXG4gICAgICAgIGNob2ljZUlhMVByb2Nlc3MxMi53aGVuKHNmbi5Db25kaXRpb24ubnVtYmVyRXF1YWxzKCckLlBheWxvYWQuc3RhdHVzQ29kZScsIDIwMCksIHBhc3NTYXZlSW1hZ2VQcm9jZXNzMjJfMSk7XG5cbiAgICAgICAgY2hvaWNlSWE0UHJvY2VzczIwLm90aGVyd2lzZShwYXNzU2F2ZUltYWdlUHJvY2VzczIyXzEpO1xuXG4gICAgICAgIGNvbnN0IHBhc3NTYXZlSW1hZ2VQcm9jZXNzMjJfMiA9IG5ldyBzZm4uUGFzcyh0aGlzLCBgQWdyZWdhciBkYXRvcyBkZSBwYXNvIDQke3Byb3BzLnN1ZmZpeERldmVsb3Blcn1gLCB7XG4gICAgICAgICAgICByZXN1bHQ6IHNmbi5SZXN1bHQuZnJvbU9iamVjdCh7XG4gICAgICAgICAgICAgICAgcHJvY2Vzc19pZDogNCxcbiAgICAgICAgICAgICAgICBwcm9jZXNzX2Rlc2NyaXB0aW9uOiBcIkVudmllbmRvIGltYWdlbiBkZSBzdXBlciBoZXJvZVwiXG4gICAgICAgICAgICB9KSxcbiAgICAgICAgICAgIHJlc3VsdFBhdGg6ICckLmNoYW5nZScsXG4gICAgICAgIH0pO1xuICAgICAgICBwYXNzU2F2ZUltYWdlUHJvY2VzczIyXzEubmV4dChwYXNzU2F2ZUltYWdlUHJvY2VzczIyXzIpO1xuXG4gICAgICAgIGNvbnN0IHVwZGF0ZVNhdmVJbWFnZVByb2Nlc3MyMyA9IG5ldyB0YXNrcy5MYW1iZGFJbnZva2UodGhpcywgYEFjdHVhbGl6YXIgcmVnaXN0cm8gYSBpZCA0JHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgbGFtYmRhRnVuY3Rpb246IHByb3BzLmxhbWJkYVVwZGF0ZVJvdyxcbiAgICAgICAgICAgIGlucHV0UGF0aDogXCIkXCIsXG4gICAgICAgICAgICBvdXRwdXRQYXRoOiBcIiRcIixcbiAgICAgICAgICAgIHJlc3VsdFBhdGg6IFwiJFwiLFxuICAgICAgICB9KTtcbiAgICAgICAgcGFzc1NhdmVJbWFnZVByb2Nlc3MyMl8yLm5leHQodXBkYXRlU2F2ZUltYWdlUHJvY2VzczIzKTtcblxuICAgICAgICBjb25zdCBTYXZlUGhvdG9Qcm9jZXNzMjIgPSBuZXcgdGFza3MuTGFtYmRhSW52b2tlKHRoaXMsIGBQcm9jZXNvIFNhdmUgaW1hZ2VzJHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgbGFtYmRhRnVuY3Rpb246IHByb3BzLmxhbWJkYVNhdmVQaG90byxcbiAgICAgICAgICAgIGlucHV0UGF0aDogXCIkLlBheWxvYWRcIixcbiAgICAgICAgICAgIHJlc3VsdFBhdGg6IFwiJFwiLFxuICAgICAgICB9KTtcbiAgICAgICAgdXBkYXRlU2F2ZUltYWdlUHJvY2VzczIzLm5leHQoU2F2ZVBob3RvUHJvY2VzczIyKTtcblxuICAgICAgICBjb25zdCBwYXNzRmluaXNoUHJvY2VzczIzXzEgPSBuZXcgc2ZuLlBhc3ModGhpcywgYEZpbHRyYXIgQm9keSBwYXNvIDUke3Byb3BzLnN1ZmZpeERldmVsb3Blcn1gLCB7XG4gICAgICAgICAgICBvdXRwdXRQYXRoOiBcIiQuUGF5bG9hZFwiLFxuICAgICAgICB9KTtcbiAgICAgICAgU2F2ZVBob3RvUHJvY2VzczIyLm5leHQocGFzc0ZpbmlzaFByb2Nlc3MyM18xKTtcblxuICAgICAgICBjb25zdCBwYXNzRmluaXNoUHJvY2VzczIzID0gbmV3IHNmbi5QYXNzKHRoaXMsIGBBZ3JlZ2FyIGRhdG9zIGRlIHBhc28gNSR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIHJlc3VsdDogc2ZuLlJlc3VsdC5mcm9tT2JqZWN0KHtcbiAgICAgICAgICAgICAgICBwcm9jZXNzX2lkOiA1LFxuICAgICAgICAgICAgICAgIHByb2Nlc3NfZGVzY3JpcHRpb246IFwiRmluYWxpemFkb1wiXG4gICAgICAgICAgICB9KSxcbiAgICAgICAgICAgIHJlc3VsdFBhdGg6ICckLmNoYW5nZScsXG4gICAgICAgIH0pO1xuICAgICAgICBwYXNzRmluaXNoUHJvY2VzczIzXzEubmV4dChwYXNzRmluaXNoUHJvY2VzczIzKTtcblxuICAgICAgICBjb25zdCB1cGRhdGVGaW5pc2hQcm9jZXNzMjQgPSBuZXcgdGFza3MuTGFtYmRhSW52b2tlKHRoaXMsIGBBY3R1YWxpemFyIHJlZ2lzdHJvIGEgaWQgNSR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIGxhbWJkYUZ1bmN0aW9uOiBwcm9wcy5sYW1iZGFVcGRhdGVSb3csXG4gICAgICAgICAgICBpbnB1dFBhdGg6IFwiJFwiLFxuICAgICAgICAgICAgb3V0cHV0UGF0aDogXCIkXCIsXG4gICAgICAgICAgICByZXN1bHRQYXRoOiBcIiRcIixcbiAgICAgICAgfSk7XG4gICAgICAgIHBhc3NGaW5pc2hQcm9jZXNzMjMubmV4dCh1cGRhdGVGaW5pc2hQcm9jZXNzMjQpO1xuXG4gICAgICAgIGNvbnN0IGV4ZWN1dGVTb2NrZXQgPSBuZXcgdGFza3MuTGFtYmRhSW52b2tlKHRoaXMsIGBFamVjdXRhciBTb2NrZXQke3Byb3BzLnN1ZmZpeERldmVsb3Blcn1gLCB7XG4gICAgICAgICAgICBsYW1iZGFGdW5jdGlvbjogcHJvcHMubGFtYmRhRm9yU3RhdHVzLFxuICAgICAgICAgICAgaW5wdXRQYXRoOiBcIiRcIixcbiAgICAgICAgICAgIG91dHB1dFBhdGg6IFwiJFwiLFxuICAgICAgICAgICAgcmVzdWx0UGF0aDogXCIkXCIsXG4gICAgICAgIH0pO1xuICAgICAgICB1cGRhdGVGaW5pc2hQcm9jZXNzMjQubmV4dChleGVjdXRlU29ja2V0KTtcblxuICAgICAgICB3YWl0UmVrb2duaXRpb25Qcm9jZXNzNFxuICAgICAgICAgICAgLm5leHQocGFzc0FuYWx5dGljc1Byb2Nlc3M1KVxuICAgICAgICAgICAgLm5leHQodXBkYXRlQW5hbHl0aWNzUHJvY2VzczYpXG4gICAgICAgICAgICAubmV4dChhcHBseUFuYWx5dGljc1Byb2Nlc3M3KVxuICAgICAgICAgICAgLm5leHQod2FpdENvbnZlcnRJbWFnZTgpXG4gICAgICAgICAgICAubmV4dChwYXNzSW1hZ2VJYVByb2Nlc3M5KVxuICAgICAgICAgICAgLm5leHQodXBkYXRlQW5hbHl0aWNzUHJvY2VzczEwKVxuICAgICAgICAgICAgLm5leHQoYXBwbHlJQTFQcm9jZXNzMTEpXG4gICAgICAgICAgICAubmV4dChjaG9pY2VJYTFQcm9jZXNzMTIpXG5cblxuICAgICAgICByZXR1cm4gbmV3IHNmbi5TdGF0ZU1hY2hpbmUodGhpcywgYHN0YXRlLW1hY2hpbmUtZGVzJHtwcm9wcy5zdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgc3RhdGVNYWNoaW5lVHlwZTogc2ZuLlN0YXRlTWFjaGluZVR5cGUuU1RBTkRBUkQsXG4gICAgICAgICAgICBzdGF0ZU1hY2hpbmVOYW1lOiBgc3RhdGUtbWFjaGluZS1kZXMke3Byb3BzLnN1ZmZpeERldmVsb3Blcn1gLFxuICAgICAgICAgICAgcm9sZTogc3RhdGVNYWNoaW5lUm9sZSxcbiAgICAgICAgICAgIGRlZmluaXRpb246IHBhc3NSZWtvZ25pdGlvblByb2Nlc3MxXG4gICAgICAgICAgICAgICAgLm5leHQodXBkYXRlUmVrb2duaXRpb25Qcm9jZXNzMilcbiAgICAgICAgICAgICAgICAubmV4dChhcHBseVJla29nbml0aW9uUHJvY2VzczMpXG4gICAgICAgICAgICAgICAgLm5leHQoY2hvaWNlUmVrb2duaXRpb25Qcm9jZXNzNClcbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBjcmVhdGVMYW1iZGFFeGVjdXRpb25TRihzdGVwRnVuY3Rpb246IHNmbi5TdGF0ZU1hY2hpbmUsIHF1ZXVlOiBzcXMuSVF1ZXVlLCBjbG91ZHdhdGNoUG9saWN5OiBpYW0uUG9saWN5U3RhdGVtZW50LCBzdWZmaXhEZXZlbG9wZXI6IHN0cmluZykge1xuICAgICAgICBjb25zdCBsYW1iZGFFeGVjdXRpb25TRlJvbGUgPSBuZXcgaWFtLlJvbGUodGhpcywgYGxhbWJkYS1yb2xlLWV4ZWN1dGlvbi1zZi1kZXMtaGFuZGxlciR7c3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIGFzc3VtZWRCeTogbmV3IGlhbS5TZXJ2aWNlUHJpbmNpcGFsKCdsYW1iZGEuYW1hem9uYXdzLmNvbScpLFxuICAgICAgICAgICAgcm9sZU5hbWU6IGBsYW1iZGEtcm9sZS1leGVjdXRpb24tc2YtZGVzJHtzdWZmaXhEZXZlbG9wZXJ9YCxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiAnUm9sIHBhcmEgZnVuY2nDs24gbGFtYmRhIHF1ZSBlamVjdXRhIHN0ZXAgZnVuY3Rpb24nLFxuICAgICAgICB9KTtcblxuICAgICAgICBjb25zdCBzdGF0ZU1hY2hpbmVFeGVjdXRpb25Qb2xpY3kgPSBuZXcgaWFtLlBvbGljeVN0YXRlbWVudCh7XG4gICAgICAgICAgICBlZmZlY3Q6IGlhbS5FZmZlY3QuQUxMT1csXG4gICAgICAgICAgICBhY3Rpb25zOiBbXG4gICAgICAgICAgICAgICAgXCJzdGF0ZXM6KlwiXG4gICAgICAgICAgICBdLFxuICAgICAgICAgICAgcmVzb3VyY2VzOiBbXG4gICAgICAgICAgICAgICAgYCR7c3RlcEZ1bmN0aW9uLnN0YXRlTWFjaGluZUFybn1gXG4gICAgICAgICAgICBdXG4gICAgICAgIH0pO1xuXG4gICAgICAgIGNvbnN0IHNxc1BvbGljeSA9IG5ldyBpYW0uUG9saWN5U3RhdGVtZW50KHtcbiAgICAgICAgICAgIGVmZmVjdDogaWFtLkVmZmVjdC5BTExPVyxcbiAgICAgICAgICAgIGFjdGlvbnM6IFtcbiAgICAgICAgICAgICAgICBcInNxczoqXCJcbiAgICAgICAgICAgIF0sXG4gICAgICAgICAgICByZXNvdXJjZXM6IFtcbiAgICAgICAgICAgICAgICBgJHtxdWV1ZS5xdWV1ZUFybn1gXG4gICAgICAgICAgICBdXG4gICAgICAgIH0pO1xuXG5cbiAgICAgICAgbGFtYmRhRXhlY3V0aW9uU0ZSb2xlLmFkZFRvUG9saWN5KHN0YXRlTWFjaGluZUV4ZWN1dGlvblBvbGljeSk7XG4gICAgICAgIGxhbWJkYUV4ZWN1dGlvblNGUm9sZS5hZGRUb1BvbGljeShzcXNQb2xpY3kpXG4gICAgICAgIGxhbWJkYUV4ZWN1dGlvblNGUm9sZS5hZGRUb1BvbGljeShjbG91ZHdhdGNoUG9saWN5KTtcblxuXG4gICAgICAgIGNvbnN0IGxhbWJkYUV4ZWN1dGUgPSBuZXcgbGFtYmRhLkZ1bmN0aW9uKHRoaXMsIGBTdGVwRnVuY3Rpb25FeGVjdXRpb25EZXNIYW5kbGVyJHtzdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgZnVuY3Rpb25OYW1lOiBgU3RlcEZ1bmN0aW9uRXhlY3V0aW9uRGVzJHtzdWZmaXhEZXZlbG9wZXJ9YCxcbiAgICAgICAgICAgIHJ1bnRpbWU6IGxhbWJkYS5SdW50aW1lLlBZVEhPTl8zXzksXG4gICAgICAgICAgICBjb2RlOiBsYW1iZGEuQ29kZS5mcm9tQXNzZXQoJ2xhbWJkYS9zdGVwZnVuY3Rpb24nKSxcbiAgICAgICAgICAgIGhhbmRsZXI6ICdleGVjdXRpb25fZWIubGFtYmRhX2hhbmRsZXInLFxuICAgICAgICAgICAgcm9sZTogbGFtYmRhRXhlY3V0aW9uU0ZSb2xlLFxuICAgICAgICAgICAgdGltZW91dDogY2RrLkR1cmF0aW9uLnNlY29uZHMoNjApLFxuICAgICAgICAgICAgZW52aXJvbm1lbnQ6IHtcbiAgICAgICAgICAgICAgICBcIkFSTl9TVEVQX0ZVTkNUSU9OXCI6IHN0ZXBGdW5jdGlvbi5zdGF0ZU1hY2hpbmVBcm4sXG4gICAgICAgICAgICAgICAgXCJRVUVVRV9VUkxcIjogcXVldWUucXVldWVVcmxcbiAgICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIGxhbWJkYUV4ZWN1dGU7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBjcmVhdGVGYWlsTWV0cmljKFN0ZXBGdW5jdGlvbjogc2ZuLlN0YXRlTWFjaGluZSwgc25zRmFpbDogc25zLklUb3BpYywgc3VmZml4RGV2ZWxvcGVyOiBzdHJpbmcpIHtcbiAgICAgICAgY29uc3QgYWxhcm0gPSBuZXcgY2xvdWR3YXRjaC5BbGFybSh0aGlzLCBgU3RlcEZ1bmN0aW9uRGVzRmFpbEFsYXJtJHtzdWZmaXhEZXZlbG9wZXJ9YCwge1xuICAgICAgICAgICAgbWV0cmljOiBTdGVwRnVuY3Rpb24ubWV0cmljRmFpbGVkKCksXG4gICAgICAgICAgICBhbGFybU5hbWU6IGBTdGVwRnVuY3Rpb25EZXNGYWlsQWxhcm0ke3N1ZmZpeERldmVsb3Blcn1gLFxuICAgICAgICAgICAgdGhyZXNob2xkOiAxLFxuICAgICAgICAgICAgZXZhbHVhdGlvblBlcmlvZHM6IDEsXG4gICAgICAgICAgICBjb21wYXJpc29uT3BlcmF0b3I6IGNsb3Vkd2F0Y2guQ29tcGFyaXNvbk9wZXJhdG9yLkdSRUFURVJfVEhBTl9PUl9FUVVBTF9UT19USFJFU0hPTEQsXG4gICAgICAgICAgICBhbGFybURlc2NyaXB0aW9uOiAnTGEgU3RlcCBGdW5jdGlvbiBoYSB0ZW5pZG8gZWplY3VjaW9uZXMgZmFsbGlkYXMnLFxuICAgICAgICB9KTtcbiAgICAgICAgYWxhcm0uYWRkQWxhcm1BY3Rpb24obmV3IGNsb3Vkd2F0Y2hBY3Rpb25zLlNuc0FjdGlvbihzbnNGYWlsKSk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBjcmVhdGVFdmVudEJyaWRnZVNmKGxhbWJkYTogbGFtYmRhLklGdW5jdGlvbiwgc3VmZml4RGV2ZWxvcGVyOiBzdHJpbmcpIHtcbiAgICAgICAgY29uc3QgcnVsZSA9IG5ldyBldmVudHMuUnVsZShcbiAgICAgICAgICAgIHRoaXMsXG4gICAgICAgICAgICBgZGVzLUV2ZW50QnJpZGdlU2Yke3N1ZmZpeERldmVsb3Blcn1gLCB7XG4gICAgICAgICAgICBydWxlTmFtZTogYGRlcy1FdmVudEJyaWRnZVNmJHtzdWZmaXhEZXZlbG9wZXJ9YCxcbiAgICAgICAgICAgIGVuYWJsZWQ6IHRydWUsXG4gICAgICAgICAgICBzY2hlZHVsZTogZXZlbnRzLlNjaGVkdWxlLmNyb24oeyBtaW51dGU6ICcqJyB9KSxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiBgUmVnbGEgZW5jYXJnYWRhIGRlIGluaWNpYWxpemFyIGVsIHByb2Nlc28gY2FkYSBtaW51dG9gXG4gICAgICAgIH0pO1xuICAgICAgICBydWxlLmFkZFRhcmdldChuZXcgdGFyZ2V0cy5MYW1iZGFGdW5jdGlvbihsYW1iZGEsIHsgZXZlbnQ6IGV2ZW50cy5SdWxlVGFyZ2V0SW5wdXQuZnJvbU9iamVjdCh7fSkgfSkpO1xuICAgIH1cblxuICAgIHByaXZhdGUgY3JlYXRlRXZlbnRCcmlkZ2VTb2NrZXQobGFtYmRhOiBsYW1iZGEuSUZ1bmN0aW9uLCBzdWZmaXhEZXZlbG9wZXI6IHN0cmluZykge1xuICAgICAgICBjb25zdCBydWxlID0gbmV3IGV2ZW50cy5SdWxlKFxuICAgICAgICAgICAgdGhpcyxcbiAgICAgICAgICAgIGBkZXMtRXZlbnRCcmlkZ2VTb2NrZXQke3N1ZmZpeERldmVsb3Blcn1gLCB7XG4gICAgICAgICAgICBydWxlTmFtZTogYGRlcy1FdmVudEJyaWRnZVNvY2tldCR7c3VmZml4RGV2ZWxvcGVyfWAsXG4gICAgICAgICAgICBlbmFibGVkOiB0cnVlLFxuICAgICAgICAgICAgc2NoZWR1bGU6IGV2ZW50cy5TY2hlZHVsZS5jcm9uKHsgbWludXRlOiAnKi81JyB9KSxcbiAgICAgICAgICAgIGRlc2NyaXB0aW9uOiBgUmVnbGEgZW5jYXJnYWRhIGRlIGluaWNpYWxpemFyIGVsIHByb2Nlc28gY2FkYSBtaW51dG9gXG4gICAgICAgIH0pO1xuICAgICAgICBydWxlLmFkZFRhcmdldChuZXcgdGFyZ2V0cy5MYW1iZGFGdW5jdGlvbihsYW1iZGEsIHsgZXZlbnQ6IGV2ZW50cy5SdWxlVGFyZ2V0SW5wdXQuZnJvbU9iamVjdCh7fSkgfSkpO1xuICAgIH1cbn0iXX0=