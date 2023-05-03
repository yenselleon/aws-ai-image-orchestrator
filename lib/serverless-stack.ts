import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';



interface ServerlessStackProps extends cdk.StackProps {
  bucketImagesName: string
}

export class ServerlessStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ServerlessStackProps) {
    super(scope, id, props);
  

    const bucket =  s3.Bucket.fromBucketName(this, 'ImageBucket', props.bucketImagesName);

    const s3Policy = new iam.PolicyStatement({
      actions: ['s3:PutObject'],
      resources: [`${bucket.bucketArn}/*`],
    });
    
    const uploadiImageLambda = new lambda.Function(this, 'UploadImageHandler', {
      runtime: lambda.Runtime.NODEJS_14_X,    // execution environment
      code: lambda.Code.fromAsset('lambda'),  // code loaded from "lambda" directory
      handler: 'upload-image.handler',         // file is "upload-image", function is "handler"
      environment: {
        bucketImagesName:props.bucketImagesName
      }
    });

    
    uploadiImageLambda.addToRolePolicy(s3Policy);

    const api = new apigateway.RestApi(this, 'des-api');

    const resource = api.root.addResource('upload-image');

    resource.addMethod('POST', new apigateway.LambdaIntegration(uploadiImageLambda));


    /*////////////
      LAMBDA process image with rekognition
    ////////////*/

    const imageProcessLambda = new lambda.Function(this, 'ProcessImageRekognitionFaceDetection', {
      runtime: lambda.Runtime.NODEJS_14_X,    // execution environment
      code: lambda.Code.fromAsset('lambda'),  // code loaded from "lambda" directory
      handler: 'process-image-rekognition.handler',         // file is "upload-image", function is "handler"
      environment: {
        BUCKET_IMAGES_NAME: props.bucketImagesName
      }
    })

  }
}