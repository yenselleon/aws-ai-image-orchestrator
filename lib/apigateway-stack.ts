import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';

interface ApiGatewayStackProps extends cdk.StackProps {
  bucketImagesName: string
}

export class ApiGatewayStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ApiGatewayStackProps,  suffixDeveloper: string = "") {
    super(scope, id, props);
  

    const assetsBucket = this.createBucketForAssets(props.bucketImagesName);

    const apiGateway = this.createAPIGateway();

    const executeRole = this.createExecutionRole(assetsBucket);
    assetsBucket.grantReadWrite(executeRole);

    const s3Integration = this.createS3Integration(assetsBucket, executeRole);

    this.addAssetsEndpoint(apiGateway, s3Integration);
  }

  private createBucketForAssets(bucketName: string) {
    return s3.Bucket.fromBucketName(this, 'ImageBucket', bucketName);
   
  }

  private createAPIGateway() {
    return new apigateway.RestApi(this, "des-api-test", {
      restApiName: "Api para proyecto DES",
    });
  }

  private createExecutionRole(bucket: s3.IBucket) {
    const executeRole = new iam.Role(this, "api-gateway-s3-assume-role", {
      assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
      roleName: "API-Gateway-S3-Integration-Role",
    });

    executeRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ['s3:PutObject'],
       resources: [`${bucket.bucketArn}/*`],
      })
    );

    return executeRole;
  }

  private createS3Integration(assetsBucket: s3.IBucket, executeRole: iam.Role) {
    return new apigateway.AwsIntegration({
      service: "s3",
      integrationHttpMethod: "PUT",
      path: `${assetsBucket.bucketName}/{folder}/{key}`,
      options: {
        credentialsRole: executeRole,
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
        requestTemplates: {
            'application/json': `{
              "Bucket": "${assetsBucket.bucketName}",
              "Key": "$input.path('$.fileName')",
              "Body": "$util.base64Decode($input.body)",
              "ContentType": "$input.params().header.get('Content-Type')",
            }`
          }
      },
    });
  }

  private addAssetsEndpoint(
    apiGateway: apigateway.RestApi,
    s3Integration: apigateway.AwsIntegration
  ) {
    apiGateway.root
      .addResource("assets")
      .addResource("{folder}")
      .addResource("{key}")
      .addMethod("PUT", s3Integration, {
        methodResponses: [
          {
            statusCode: "200",
            responseParameters: {
              "method.response.header.Content-Type": true,
              'method.response.header.Access-Control-Allow-Origin': true
            },
          },
        ],
        requestParameters: {
          "method.request.path.folder": true,
          "method.request.path.key": true,
          "method.request.header.Content-Type": true,
        },
      });

  }
}