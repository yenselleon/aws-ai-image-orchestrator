import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as apigatewayv2 from 'aws-cdk-lib/aws-apigatewayv2';

interface ServerlessStackProps extends cdk.StackProps {
  bucketImagesName: string,
  bucketDataName: string
}

export class ServerlessStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ServerlessStackProps, suffixDeveloper: string = "") {
    super(scope, id, props);
    
    /** Layers **/
    //This layer contains the AWS Wrangler library for Python 3.9
    // const awswrangle_layer = lambda.LayerVersion.fromLayerVersionArn(
    //   this,
    //   `awsdatawrangler${suffixDeveloper}`,
    //   "arn:aws:lambda:eu-west-1:336392948345:layer:AWSDataWrangler-Python39:5"
    // );
    // /** End Layers **/

    // const bucket =  s3.Bucket.fromBucketName(this, `ImageBucket${suffixDeveloper}`, props.bucketImagesName);

    // const s3Policy = new iam.PolicyStatement({
    //   actions: ['s3:PutObject'],
    //   resources: [`${bucket.bucketArn}/*`],
    // });

    // const uploadiImageLambda = new lambda.Function(this, `UploadImageHandler${suffixDeveloper}`, {
    //   runtime: lambda.Runtime.NODEJS_14_X,    // execution environment
    //   code: lambda.Code.fromAsset('lambda'),  // code loaded from "lambda" directory
    //   handler: 'upload-image.handler',         // file is "upload-image", function is "handler"
    //   environment: {
    //     bucketImagesName:props.bucketImagesName
    //   }
    // });

    
    // uploadiImageLambda.addToRolePolicy(s3Policy);

    // const api = new apigateway.RestApi(this, 'des-api',
    // {
    //   restApiName: `des-api${suffixDeveloper}`
    // });

    // const resource = api.root.addResource('upload-image');

    // resource.addMethod('POST', new apigateway.LambdaIntegration(uploadiImageLambda));

    
    // /* Star Lambda Process Data */

    // // The objetive for this lambda is process data result 
    // // of process picture with Rekognition and save in format parquet
    // // onto S3 Bucket with a Glue Data Catalog

    // const lambdaProcessDataRole = new iam.Role(this, `lambda-role-process-data-des-handler${suffixDeveloper}`, {
    //   assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    //   roleName: `lambda-role-process-data-des${suffixDeveloper}`,
    //   description: 'Rol para función lambda que es utilizada para backend',
    // });

    // const s3_inline_policy_data_put = new iam.PolicyStatement({
    //   effect: iam.Effect.ALLOW,
    //   actions: [
    //       "s3:ListBucket",
    //       "s3:PutObject",
    //       "s3:DeleteObject"
    //       //"s3:GetObject"
    //   ],
    //   resources: [
    //     `arn:aws:s3:::${props.bucketDataName}`,
    //     `arn:aws:s3:::${props.bucketDataName}/*`
    //   ]
    // });

    // const glue_inline_policy_data_put = new iam.PolicyStatement({
    //   effect: iam.Effect.ALLOW,
    //   actions: [
    //       "glue:GetTable",
    //       "glue:CreateTable",
    //       "glue:BatchCreatePartition"
    //   ],
    //   resources: [
    //     `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:catalog`,
    //     `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:database/des`,
    //     `arn:aws:glue:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:database/des/*`
    //   ]
    // });

    // lambdaProcessDataRole.addToPolicy(s3_inline_policy_data_put);
    // lambdaProcessDataRole.addToPolicy(glue_inline_policy_data_put);


    // new lambda.Function(this, `ProcessDataDesHandler${suffixDeveloper}`, {
    //   functionName: `ProcessDataDes${suffixDeveloper}`,
    //   runtime: lambda.Runtime.PYTHON_3_9,
    //   code: lambda.Code.fromAsset('lambda/data'),
    //   handler: 'lambda_function.lambda_handler',
    //   role: lambdaProcessDataRole,
    //   layers:[awswrangle_layer],
    //   memorySize: 256,
    //   timeout: cdk.Duration.minutes(1),
    //   environment:{
    //     "GLUE_DATABASE": "des",
    //     "GLUE_TABLE": "test_data",
    //     "DESTINATION_BUCKET": props.bucketDataName,
    //     "DESTINATION_PREFIX": "test_data"
    //   }
    // });
    // /* End Lambda Process Data */

    // /* 
    //   //////////////////////////////////////
    //   Star Lambda Process Image Rekognition 
    //   /////////////////////////////////////
    // */

    // const lambdaImageProcessRekognition = new iam.Role(this, `lambda-role-process-data-des-handler${suffixDeveloper}`, {
    //   assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    //   roleName: `lambda-role-process-image-des${suffixDeveloper}`,
    //   description: 'Rol para función lambda para inicializar la deteccion de rostros con rekognition',
    // });

    // const rekognition_process_image_policy = new iam.PolicyStatement({
    //   effect: iam.Effect.ALLOW,
    //   actions: [
    //       "rekognition:DetectFaces",
    //       "s3:Get",
    //       "s3-object-lambda:Get*",
    //       "s3-object-lambda:List*",
    //   ],
    //   resources: [
    //     `arn:aws:iam::aws:policy/AmazonRekognitionReadOnlyAccess`,
    //   ]
    // });

    // lambdaImageProcessRekognition.addToPolicy(rekognition_process_image_policy);

    // const processImageRekognition = new lambda.Function(this, `ProcessImage${suffixDeveloper}`, {
    //   runtime: lambda.Runtime.NODEJS_18_X,    // execution environment
    //   code: lambda.Code.fromAsset('lambda'),  // code loaded from "lambda" directory
    //   handler: 'upload-image.handler',         // file is "upload-image", function is "handler"
    //   environment: {
    //     BUCKET_IMAGES_NAME: props.bucketImagesName
    //   }
    // });


    

    /*
      ////////////////////////////////// 
      End Lambda Process Image Rekognition 
      /////////////////////////////////
    */

    // Create Web socket API  and Lambda for get status in step function 

    const LambdaForStatus =  this.createLambdaForGetStatus ();
    // this.createRolToExecute(LambdaForStatus);

    const WebSocketApi = this.createWebSocketApi();
    const websocketIntegration = this.createIntegrationToWebSocketApi(WebSocketApi, LambdaForStatus);

    const deployment =  this.createDeploymentForWebSocket(WebSocketApi);

    const connectRoute = this.createRouteToConnect(WebSocketApi,websocketIntegration );
    const disconnectRoute = this.createRouteToDisconnect(WebSocketApi,websocketIntegration );
    const defaultRoute = this.createRouteToDefault(WebSocketApi,websocketIntegration );


    deployment.node.addDependency(connectRoute);
    deployment.node.addDependency(disconnectRoute);
    deployment.node.addDependency(defaultRoute);

    this.createStageInWebSocketApi(WebSocketApi, deployment);
    this.createPermissonToInvokeLambda(LambdaForStatus, WebSocketApi);
  }
 
  private createLambdaForGetStatus(){
    return  new lambda.Function(this, 'getStatusLambda', {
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

  private createWebSocketApi(){
    return new apigatewayv2.CfnApi(this, 'WebSocketApiV1', {
      name:'WebSocketApiV1',
      protocolType: `WEBSOCKET`,
      routeSelectionExpression: '$request.body.action',
      });
  }

  private createIntegrationToWebSocketApi( websocketApi: any, websocketHandler: any  ){
    return  new apigatewayv2.CfnIntegration(this, 'WebSocketIntegration', {
      apiId: websocketApi.ref,
      integrationType: 'AWS_PROXY',
      integrationUri: `arn:${cdk.Aws.PARTITION}:apigateway:${cdk.Aws.REGION}:lambda:path/2015-03-31/functions/${websocketHandler.functionArn}/invocations`,
      });
  }


  private createDeploymentForWebSocket(websocketApi: any){
    return new apigatewayv2.CfnDeployment(this, 'Deployment', {
      apiId: websocketApi.ref,
      });
  }

  private createRouteToConnect(websocketApi: any , websocketIntegration: any  ){
    return new apigatewayv2.CfnRoute(this, 'ConnectRoute', {
      apiId: websocketApi.ref,
      routeKey: 'CONNECT',
      target: `integrations/${websocketIntegration.ref}`,
      });
  }
  private createRouteToDisconnect(websocketApi: any , websocketIntegration: any  ){
   return new apigatewayv2.CfnRoute(this, 'DisconnectRoute', {
      apiId: websocketApi.ref,
      routeKey: 'DISCONNECT',
      target: `integrations/${websocketIntegration.ref}`,
      });
  }
  private createRouteToDefault(websocketApi: any , websocketIntegration: any  ){
   return  new apigatewayv2.CfnRoute(this, 'DefaultRoute', {
      apiId: websocketApi.ref,
      routeKey: 'DEFAULT',
      target: `integrations/${websocketIntegration.ref}`,
      });
  }

  private createStageInWebSocketApi(websocketApi: any , deployment: any){
   return new apigatewayv2.CfnStage(this, 'WebSocketStage', {
      apiId: websocketApi.ref,
      deploymentId: deployment.ref,
      stageName: 'dev',
      autoDeploy: true,
      });
  }

  private createPermissonToInvokeLambda(websocketHandler: lambda.Function, websocketApi: any){
    new lambda.CfnPermission(this, 'InvokePermission', {
      action: 'lambda:InvokeFunction',
      functionName: websocketHandler.functionArn,
      principal: `apigateway.${cdk.Aws.URL_SUFFIX}`,
      sourceArn: `arn:${cdk.Aws.PARTITION}:execute-api:${cdk.Aws.REGION}:${cdk.Aws.ACCOUNT_ID}:${websocketApi.ref}/*`,
  });
  }
}