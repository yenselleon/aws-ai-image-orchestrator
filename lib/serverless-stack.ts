import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';

interface ServerlessStackProps extends cdk.StackProps {
  bucketImagesName: string,
  bucketDataName: string
}

export class ServerlessStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ServerlessStackProps, suffixDeveloper: string = "") {
    super(scope, id, props);
    
    /** Layers **/
    //This layer contains the AWS Wrangler library for Python 3.9
    const awswrangle_layer = lambda.LayerVersion.fromLayerVersionArn(
      this,
      `awsdatawrangler${suffixDeveloper}`,
      "arn:aws:lambda:us-east-1:336392948345:layer:AWSDataWrangler-Python39:5"
    );
    /** End Layers **/

    const bucket =  s3.Bucket.fromBucketName(this, `ImageBucket${suffixDeveloper}`, props.bucketImagesName);

    const s3Policy = new iam.PolicyStatement({
      actions: ['s3:PutObject'],
      resources: [`${bucket.bucketArn}/*`],
    });

    const uploadiImageLambda = new lambda.Function(this, `UploadImageHandler${suffixDeveloper}`, {
      runtime: lambda.Runtime.NODEJS_14_X,    // execution environment
      code: lambda.Code.fromAsset('lambda'),  // code loaded from "lambda" directory
      handler: 'upload-image.handler',         // file is "upload-image", function is "handler"
      environment: {
        bucketImagesName:props.bucketImagesName
      }
    });


    uploadiImageLambda.addToRolePolicy(s3Policy);

    const api = new apigateway.RestApi(this, 'des-api',
    {
      restApiName: `des-api${suffixDeveloper}`
    });

    const resource = api.root.addResource('upload-image');

    resource.addMethod('POST', new apigateway.LambdaIntegration(uploadiImageLambda));

    
    /* Star Lambda Process Data */

    // The objetive for this lambda is process data result 
    // of process picture with Rekognition and save in format parquet
    // onto S3 Bucket with a Glue Data Catalog

    const lambdaProcessDataRole = new iam.Role(this, `lambda-role-process-data-des-handler${suffixDeveloper}`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      roleName: `lambda-role-process-data-des${suffixDeveloper}`,
      description: 'Rol para función lambda que es utilizada para backend',
    });

    const s3_inline_policy_data_put = new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: [
          "s3:ListBucket",
          "s3:PutObject"
          //"s3:GetObject"
      ],
      resources: [
        `arn:aws:s3:::${props.bucketDataName}`,
        `arn:aws:s3:::${props.bucketDataName}/*`
      ]
    });

    lambdaProcessDataRole.addToPolicy(s3_inline_policy_data_put);


    new lambda.Function(this, `ProcessDataDesHandler${suffixDeveloper}`, {
      functionName: `ProcessDataDes${suffixDeveloper}`,
      runtime: lambda.Runtime.PYTHON_3_9,
      code: lambda.Code.fromAsset('lambda/data'),
      handler: 'lambda_function.lambda_handler',
      role: lambdaProcessDataRole,
      layers:[awswrangle_layer]
    });
    /* End Lambda Process Data */

  }
}