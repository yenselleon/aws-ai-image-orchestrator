import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigw from 'aws-cdk-lib/aws-apigateway';

export class UploadImageStack extends cdk.Stack {
  constructor(scope: cdk.App, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const uploadimage = new lambda.Function(this, 'UploadImageHandler', {
      runtime: lambda.Runtime.NODEJS_14_X,    // execution environment
      code: lambda.Code.fromAsset('lambda'),  // code loaded from "lambda" directory
      handler: 'upload-image.handler'         // file is "upload-image", function is "handler"
    });


    new apigw.LambdaRestApi(this, 'Endpoint', {
      handler: uploadimage
    });

  }
}