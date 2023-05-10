import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';


interface ApiGatewayStackProps extends cdk.StackProps {
  bucketImagesName: string
}

export class ApiGatewayStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ApiGatewayStackProps,  suffixDeveloper: string = "") {
    super(scope, id, props);
  

    const assetsBucket = this.createBucketForAssets(props.bucketImagesName);

    const apiGateway = this.createAPIGateway(suffixDeveloper);

    const executeRole = this.createExecutionRole(assetsBucket, suffixDeveloper);
    assetsBucket.grantReadWrite(executeRole);

    const s3Integration = this.createS3Integration(assetsBucket, executeRole);

    this.addAssetsEndpoint(apiGateway, s3Integration);

    
  }

  private createBucketForAssets(bucketName: string) {
    return s3.Bucket.fromBucketName(this, 'ImageBucket', bucketName);
   
  }

  private createAPIGateway(suffixDeveloper: string) {
    return new apigateway.RestApi(this, `des-api-test${suffixDeveloper}`, {
      restApiName: `Api para proyecto DES${suffixDeveloper}`,
      binaryMediaTypes:["image/*"],
      defaultCorsPreflightOptions: {
        allowHeaders: [
          'Content-Type',
          'X-Amz-Date',
          'Authorization',
          'X-Api-Key',
        ],
        allowMethods: ['OPTIONS', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
        allowCredentials: true,
        allowOrigins: ['*'],
      },
    });
  }

  private createExecutionRole(bucket: s3.IBucket, suffixDeveloper: string) {
    const executeRole = new iam.Role(this, `api-gateway-s3-assume-role${suffixDeveloper}`, {
      assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
      roleName: `API-Gateway-S3-Integration-Role${suffixDeveloper}`,
    });

    executeRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ['s3:PutObject'],
       resources: [`${bucket.bucketArn}/*`],
      })
    );

    // executeRole.addToPolicy(
    //   new iam.PolicyStatement({
    //     actions: ['lambda:PutObject'],
    //    resources: [`${bucket.bucketArn}/*`],
    //   })
    // );

    executeRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ['lambda:*'],
       resources: [`*`],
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
          },
        ],
        
        requestParameters: {
          "integration.request.path.folder": "method.request.path.folder",
          "integration.request.path.key": "method.request.path.key",
        },
       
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