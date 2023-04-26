import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';

interface ApiStackProps extends cdk.StackProps {
  bucketImagesName: string,
  bucketDataName: string
}

export class ApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ApiStackProps, suffixDeveloper: string = "") {
    super(scope, id, props);

    // const bucket =  s3.Bucket.fromBucketName(this, `ImageBucket${suffixDeveloper}`, props.bucketImagesName);

    // const s3Policy = new iam.PolicyStatement({
    //   actions: ['s3:PutObject'],
    //   resources: [`${bucket.bucketArn}/*`],
    // });

    const ApiUploadImageDescRole = new iam.Role(this, `api-upload-image-des-role-handler${suffixDeveloper}`, {
      assumedBy: new iam.ServicePrincipal('apigateway.amazonaws.com'),
      roleName: `api-upload-image-des-role${suffixDeveloper}`,
      description: 'Rol para subir imagen a bucket de S3 por Api Gateway',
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

    ApiUploadImageDescRole.addToPolicy(s3_inline_policy_data_put);

    // const uploadiImageLambda = "";

    const api = new apigateway.RestApi(this, `des-api-s3${suffixDeveloper}`,
    {
      restApiName: `des-api-s3${suffixDeveloper}`,
      description: "Serves assets from the S3 bucket.",
      binaryMediaTypes: ["*/*"],
      minimumCompressionSize: 0,
    });

    const resource = api.root.addResource('upload-image').addResource('{folder}').addResource('{key}');

    // const folder = resource.addResource('{folder}');

    // const object = folder.addResource('{object}');


    const S3Integration = new apigateway.AwsIntegration({
      service: 's3',
      path: `${props.bucketImagesName}/{folder}/{key}`,
      region: 'eu-west-1',
      integrationHttpMethod: 'PUT',
      options:{
        credentialsRole: ApiUploadImageDescRole,
        integrationResponses: [
          {
            statusCode: "200",
            responseParameters: {
              "method.response.header.Content-Type": "integration.response.header.Content-Type",
            },
          },
        ],
        requestParameters: {
          "integration.request.path.folder": "method.request.path.folder",
          "integration.request.path.key": "method.request.path.key",
        },
      }
    });

    // requestParameters

    resource.addMethod('PUT', S3Integration);

    
    

  }
}