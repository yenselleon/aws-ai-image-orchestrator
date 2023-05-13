import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as sfn from 'aws-cdk-lib/aws-stepfunctions';
import * as tasks from 'aws-cdk-lib/aws-stepfunctions-tasks';
import * as apigatewayv2 from 'aws-cdk-lib/aws-apigatewayv2';
import { ApiProcessStack } from "./api-process-stack";

interface ServerlessStackProps extends cdk.StackProps {
  bucketImagesName: string,
  bucketDataName: string,
  apiProcessStack: ApiProcessStack
}

export class ServerlessStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ServerlessStackProps, suffixDeveloper: string = "") {
    super(scope, id, props);
    
    /** Layers **/
    //This layer contains the AWS Wrangler library for Python 3.9
    const awswrangle_layer = lambda.LayerVersion.fromLayerVersionArn(
      this,
      `awsdatawrangler${suffixDeveloper}`,
      "arn:aws:lambda:eu-west-1:336392948345:layer:AWSDataWrangler-Python39:5"
    );
    /** End Layers **/

    /** Star Cloudwatch Logs Lambda **/
    const cloudwatch_create_log_groups = new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
      ],
      resources: [
        `arn:aws:logs:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:*`
      ]
    });
    /** End Cloudwatch Logs Lambda **/
    
    /* Data Process Lambda */
    const lambdaProcessRekognition = this.createLambdaRekognitionProcess(props, cloudwatch_create_log_groups, suffixDeveloper);
    const lambdaProcessData = this.createLambdaDataProcess(props, awswrangle_layer, cloudwatch_create_log_groups, suffixDeveloper);

    const stateMachine = this.stateMachineDes(suffixDeveloper, lambdaProcessRekognition, lambdaProcessData);
    this.stateMachineDesTest(suffixDeveloper);
    this.createLambdaExecutionSF(props, stateMachine, cloudwatch_create_log_groups, suffixDeveloper);



    // Create Web socket API  and Lambda for get status in step function 

    const LambdaForStatus =  this.createLambdaForGetStatus (suffixDeveloper);
    // this.createRolToExecute(LambdaForStatus);

    const WebSocketApi = this.createWebSocketApi(suffixDeveloper);
    const websocketIntegration = this.createIntegrationToWebSocketApi(WebSocketApi,LambdaForStatus,suffixDeveloper);

    const deployment =  this.createDeploymentForWebSocket(WebSocketApi,suffixDeveloper);

    const connectRoute = this.createRouteToConnect(WebSocketApi,websocketIntegration,suffixDeveloper);
    const disconnectRoute = this.createRouteToDisconnect(WebSocketApi,websocketIntegration,suffixDeveloper);
    const defaultRoute = this.createRouteToDefault(WebSocketApi,websocketIntegration,suffixDeveloper);


    deployment.node.addDependency(connectRoute);
    deployment.node.addDependency(disconnectRoute);
    deployment.node.addDependency(defaultRoute);

    this.createStageInWebSocketApi(WebSocketApi, deployment, suffixDeveloper);
    this.createPermissonToInvokeLambda(LambdaForStatus, WebSocketApi,suffixDeveloper);

    const createLambdaGetUserById = this.createLambdaGetUserById();


  }


  private createLambdaDataProcess(props: ServerlessStackProps, awswrangle_layer: lambda.ILayerVersion, cloudwatch: iam.PolicyStatement, suffixDeveloper: string) {
    /* Star Lambda Process Data */

    // // The objetive for this lambda is process data result 
    // // of process picture with Rekognition and save in format parquet
    // // onto S3 Bucket with a Glue Data Catalog

    const lambdaProcessDataRole = new iam.Role(this, `lambda-role-process-data-des-handler${suffixDeveloper}`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      roleName: `lambda-role-process-data-des${suffixDeveloper}`,
      description: 'Rol para función lambda que es utilizada para backend',
    });

    const s3_inline_policy_data_put = new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: [
          "s3:ListBucket",
          "s3:PutObject",
          "s3:DeleteObject"
      ],
      resources: [
        `arn:aws:s3:::${props.bucketDataName}`,
        `arn:aws:s3:::${props.bucketDataName}/*`
      ]
    });

    const glue_inline_policy_data_put = new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: [
          "glue:GetTable",
          "glue:CreateTable",
          "glue:BatchCreatePartition"
      ],
      resources: [
        `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:catalog`,
        `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:database/des`,
        `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:database/des/*`
      ]
    });

    lambdaProcessDataRole.addToPolicy(s3_inline_policy_data_put);
    lambdaProcessDataRole.addToPolicy(glue_inline_policy_data_put);
    lambdaProcessDataRole.addToPolicy(cloudwatch);


    return new lambda.Function(this, `ProcessDataDesHandler${suffixDeveloper}`, {
      functionName: `ProcessDataDes${suffixDeveloper}`,
      runtime: lambda.Runtime.PYTHON_3_9,
      code: lambda.Code.fromAsset('lambda/data'),
      handler: 'lambda_function.lambda_handler',
      role: lambdaProcessDataRole,
      layers:[awswrangle_layer],
      memorySize: 256,
      timeout: cdk.Duration.minutes(1),
      environment:{
        "GLUE_DATABASE": "des",
        "GLUE_TABLE": "test_data",
        "DESTINATION_BUCKET": props.bucketDataName,
        "DESTINATION_PREFIX": "test_data"
      }
    });
    /* End Lambda Process Data */

  }

  private createLambdaRekognitionProcess(props: ServerlessStackProps, cloudwatch: iam.PolicyStatement, suffixDeveloper: string){
    /* 
      //////////////////////////////////////
      Star Lambda Process Image Rekognition 
      /////////////////////////////////////
    */

      const lambdaImageProcessRekognitionRole = new iam.Role(this, `lambda-role-process-rekognition-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        roleName: `lambda-role-process-rekognition-des${suffixDeveloper}`,
        description: 'Rol para función lambda para inicializar la deteccion de rostros con rekognition',
        managedPolicies:[
          iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonRekognitionReadOnlyAccess')
        ]
      });
  
      const rekognition_process_image_policy = new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
            "rekognition:DetectFaces",
            "s3:Get",
            "s3-object-lambda:Get*",
            "s3-object-lambda:List*",
        ],
        resources: [
          `arn:aws:s3:::${props.bucketImagesName}`,
        ]
      });
  
      lambdaImageProcessRekognitionRole.addToPolicy(rekognition_process_image_policy);
      lambdaImageProcessRekognitionRole.addToPolicy(cloudwatch);
  
      return new lambda.Function(this, `ProcessRekognitionDesHandler${suffixDeveloper}`, {
        functionName: `ProcessRekognitionDes${suffixDeveloper}`,
        runtime: lambda.Runtime.NODEJS_18_X,    // execution environment
        code: lambda.Code.fromAsset('lambda/rekognition'),  // code loaded from "lambda" directory
        handler: 'process-image-rekognition.handler',         // file is "upload-image", function is "handler"
        role: lambdaImageProcessRekognitionRole,
        environment: {
          BUCKET_IMAGES_NAME: props.bucketImagesName
        }
      });
  
      /*
        ////////////////////////////////// 
        End Lambda Process Image Rekognition 
        /////////////////////////////////
      */

  }

  private stateMachineDes(suffixDeveloper: string, lambdaProcessRekognition: lambda.Function, lambdaProcessData: lambda.Function) {
    const stateMachineRole = new iam.Role(this, `state-machine-role-des-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('states.amazonaws.com'),
        roleName: `statemachine-role-des-handler${suffixDeveloper}`,
        managedPolicies: [
            iam.ManagedPolicy.fromAwsManagedPolicyName('AWSLambda_FullAccess')
        ]
    });

    // const waitImagen = new sfn.Wait(this, 'Subiendo imagen', {
    //   time: sfn.WaitTime.duration(cdk.Duration.minutes(1))
    // });

    const waitProcessImage = new tasks.LambdaInvoke(this,`Procesando imagen${suffixDeveloper}`, {
      lambdaFunction: lambdaProcessRekognition,
      inputPath: "$",
      outputPath: "$",
      resultPath: "$",   
    });

    const waitProcessData = new tasks.LambdaInvoke(this,`Procesando datos${suffixDeveloper}`, {
      lambdaFunction: lambdaProcessData,
      inputPath: "$",
      outputPath: "$",
      resultPath: "$",   
    });

    const waitConvertImage = new sfn.Wait(this, `Convirtiendo imagen${suffixDeveloper}`, {
      time: sfn.WaitTime.duration(cdk.Duration.minutes(1))
    });
    

    return new sfn.StateMachine(this, `state-machine-des${suffixDeveloper}`, {
      stateMachineType: sfn.StateMachineType.STANDARD,
      stateMachineName: `state-machine-des${suffixDeveloper}`,
      role: stateMachineRole,
      definition: waitProcessImage
      .next(waitProcessData)
      .next(waitConvertImage)
    });  
  }

  private createLambdaExecutionSF(props: ServerlessStackProps, stepFunction: sfn.StateMachine, cloudwatch: iam.PolicyStatement, suffixDeveloper: string) {
    /* Star Lambda Execute Step Function */

    // The objetive for this lambda is execute the 
    // step function for the orquestation

    const lambdaExecutionSFRole = new iam.Role(this, `lambda-role-execution-sf-des-handler${suffixDeveloper}`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      roleName: `lambda-role-execution-sf-des${suffixDeveloper}`,
      description: 'Rol para función lambda que ejecuta step function',
    });

    const state_machine_execution_policy = new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: [
        "states:StartExecution",
				"states:StartSyncExecution"
      ],
      resources: [
        `${stepFunction.stateMachineArn}`
      ]
    });


    lambdaExecutionSFRole.addToPolicy(state_machine_execution_policy);
    lambdaExecutionSFRole.addToPolicy(cloudwatch);


    return new lambda.Function(this, `StepFunctionExecutionDesHandler${suffixDeveloper}`, {
      functionName: `StepFunctionExecutionDes${suffixDeveloper}`,
      runtime: lambda.Runtime.PYTHON_3_9,
      code: lambda.Code.fromAsset('lambda/stepfunction'),
      handler: 'execution.lambda_handler',
      role: lambdaExecutionSFRole,
      timeout: cdk.Duration.seconds(10),
      environment:{
        "ARN_STEP_FUNCTION": stepFunction.stateMachineArn
      }
    });

    /* End Lambda Execute Step Function */

    
  }
 
  private createLambdaForGetStatus(suffixDeveloper: string){
    return  new lambda.Function(this, `getStatusLambda${suffixDeveloper}`, {
      functionName: `getStatusLambda${suffixDeveloper}`,
      runtime: lambda.Runtime.NODEJS_14_X, 
      code: lambda.Code.fromAsset('lambda/web-socket'),
      handler: 'getStatusLambda.handler'
    });     
  }

  // private createRolToExecute( lambda: lambda.Function){
  //   const stepFunctionsPolicy = new iam.PolicyStatement({
  //     actions: [
  //       'states:DescribeExecution'
  //     ],
  //     resources: [
  //       'arn:aws:states:*:*:execution:*'
  //     ]
  //   });
  //   lambda.addToRolePolicy(stepFunctionsPolicy);
  // }

  private createWebSocketApi(suffixDeveloper: string){
    return new apigatewayv2.CfnApi(this, `WebSocketApiV1${suffixDeveloper}`, {
      name:`WebSocketApiV1${suffixDeveloper}`,
      protocolType: `WEBSOCKET`,
      routeSelectionExpression: '$request.body.action',
      });
  }

  private createIntegrationToWebSocketApi( websocketApi: any, websocketHandler: any, suffixDeveloper: string){
    return  new apigatewayv2.CfnIntegration(this, `WebSocketIntegration${suffixDeveloper}`, {
      apiId: websocketApi.ref,
      integrationType: 'AWS_PROXY',
      integrationUri: `arn:${cdk.Aws.PARTITION}:apigateway:${cdk.Aws.REGION}:lambda:path/2015-03-31/functions/${websocketHandler.functionArn}/invocations`,
      });
  }


  private createDeploymentForWebSocket(websocketApi: any, suffixDeveloper: string){
    return new apigatewayv2.CfnDeployment(this, `Deployment${suffixDeveloper}`, {
      apiId: websocketApi.ref,
      });
  }

  private createRouteToConnect(websocketApi: any , websocketIntegration: any, suffixDeveloper: string){
    return new apigatewayv2.CfnRoute(this, `ConnectRoute${suffixDeveloper}`, {
      apiId: websocketApi.ref,
      routeKey: 'CONNECT',
      target: `integrations/${websocketIntegration.ref}`,
      });
  }
  private createRouteToDisconnect(websocketApi: any , websocketIntegration: any, suffixDeveloper: string){
   return new apigatewayv2.CfnRoute(this, `DisconnectRoute${suffixDeveloper}`, {
      apiId: websocketApi.ref,
      routeKey: 'DISCONNECT',
      target: `integrations/${websocketIntegration.ref}`,
      });
  }
  private createRouteToDefault(websocketApi: any , websocketIntegration: any, suffixDeveloper: string){
   return  new apigatewayv2.CfnRoute(this, `DefaultRoute${suffixDeveloper}`, {
      apiId: websocketApi.ref,
      routeKey: 'DEFAULT',
      target: `integrations/${websocketIntegration.ref}`,
      });
  }

  private createStageInWebSocketApi(websocketApi: any , deployment: any, suffixDeveloper: string){
   return new apigatewayv2.CfnStage(this, `WebSocketStage${suffixDeveloper}`, {
      apiId: websocketApi.ref,
      deploymentId: deployment.ref,
      stageName: 'dev',
      autoDeploy: true,
      });
  }

  private createPermissonToInvokeLambda(websocketHandler: lambda.Function, websocketApi: any, suffixDeveloper: string){
    new lambda.CfnPermission(this, `InvokePermission${suffixDeveloper}`, {
      action: 'lambda:InvokeFunction',
      functionName: websocketHandler.functionArn,
      principal: `apigateway.${cdk.Aws.URL_SUFFIX}`,
      sourceArn: `arn:${cdk.Aws.PARTITION}:execute-api:${cdk.Aws.REGION}:${cdk.Aws.ACCOUNT_ID}:${websocketApi.ref}/*`,
  });
  }

  private stateMachineDesTest(suffixDeveloper: string) {
    const stateMachineRole = new iam.Role(this, `state-machine-role-des-test-handler${suffixDeveloper}`, {
        assumedBy: new iam.ServicePrincipal('states.amazonaws.com'),
        roleName: `statemachine-role-des-test-handler${suffixDeveloper}`
    });

    const waitImagen = new sfn.Wait(this, `Subiendo imagen Test${suffixDeveloper}`, {
      time: sfn.WaitTime.duration(cdk.Duration.minutes(1))
    });

    const waitProcessImage = new sfn.Wait(this, `Procesando imagen Test${suffixDeveloper}`, {
      time: sfn.WaitTime.duration(cdk.Duration.minutes(1))
    });

    const waitProcessData = new sfn.Wait(this, `Procesando datos Test${suffixDeveloper}`, {
      time: sfn.WaitTime.duration(cdk.Duration.minutes(1))
    });

    const waitConvertImage = new sfn.Wait(this, `Convirtiendo imagen Test${suffixDeveloper}`, {
      time: sfn.WaitTime.duration(cdk.Duration.minutes(1))
    });
    

    new sfn.StateMachine(this, `state-machine-des-test${suffixDeveloper}`, {
      stateMachineType: sfn.StateMachineType.STANDARD,
      stateMachineName: `state-machine-des-test${suffixDeveloper}`,
      role: stateMachineRole,
      definition: waitImagen
      .next(waitProcessImage)
      .next(waitProcessData)
      .next(waitConvertImage)
    });  
  }

  private createLambdaGetUserById(){
    const lambdaRole = new iam.Role(this, 'LambdaReadDynamoDBrole', {
       assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
     });
     
     const dynamoDBPolicy = new iam.PolicyStatement({
       effect: iam.Effect.ALLOW,
       actions: [
         'dynamodb:GetItem',
       ],
       resources: [
         `arn:aws:dynamodb:${cdk.Aws.REGION}:${cdk.Aws.ACCOUNT_ID}:table/table-des`,
       ],
     });
    
    lambdaRole.addToPolicy(dynamoDBPolicy)

    return  new lambda.Function(this, `getUserById`, {
      functionName: `getUserById`,
      runtime: lambda.Runtime.NODEJS_14_X, 
      code: lambda.Code.fromAsset('lambda/user'),
      role: lambdaRole,
      handler: 'getUserbyID.handler'
    });   

    }
}