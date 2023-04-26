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
    
    //crea rol
    const lambdaRole = new iam.Role(this, 'LambdaRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
    });

    //crea politica para agregar en el bucket una imagen 
    const s3Policy = new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['s3:PutObject'],
      resources: [new s3.Bucket(this, 'ImageBucket', {
        bucketName: props.bucketImagesName,
      }).arnForObjects('*')],
    });

    //Agregar la politica al rol 
    lambdaRole.addToPolicy(s3Policy);



    const uploadimage = new lambda.Function(this, 'UploadImageHandler', {
      runtime: lambda.Runtime.NODEJS_14_X,    // execution environment
      code: lambda.Code.fromAsset('lambda'),  // code loaded from "lambda" directory
      handler: 'upload-image.handler',         // file is "upload-image", function is "handler"
      environment: {
        bucketImagesName:props.bucketImagesName
      }
    });

    const api = new apigateway.RestApi(this, 'des-api');

    const resource = api.root.addResource('upload-image');

    resource.addMethod('POST', new apigateway.LambdaIntegration(uploadimage));

    //Agrega el rol a la lambda 
    new s3.Bucket(this, 'ImageBucketPolicy', {
      bucketName: props.bucketImagesName,
    }).grantReadWrite(uploadimage);

  }
}