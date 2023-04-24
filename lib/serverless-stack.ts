import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigw from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';


interface ServerlessStackProps extends cdk.StackProps {
  bucketImagesName: string
}

export class ServerlessStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ServerlessStackProps) {
    super(scope, id, props);

    const uploadimage = new lambda.Function(this, 'UploadImageHandler', {
      runtime: lambda.Runtime.NODEJS_14_X,    // execution environment
      code: lambda.Code.fromAsset('lambda'),  // code loaded from "lambda" directory
      handler: 'upload-image.handler',         // file is "upload-image", function is "handler"
      environment: {
        bucketImagesName:props.bucketImagesName
      }
    });


    new apigw.LambdaRestApi(this, 'Endpoint', {
      handler: uploadimage
    });

  }
}