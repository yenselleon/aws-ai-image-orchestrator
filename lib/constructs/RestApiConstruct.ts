import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';

export interface RestApiConstructProps {
    bucketImagesName: string;
    suffixDeveloper: string;
    lambdaSendTask: lambda.IFunction;
    authorizer?: apigateway.IAuthorizer;
}

export class RestApiConstruct extends Construct {
    public readonly api: apigateway.RestApi;

    constructor(scope: Construct, id: string, props: RestApiConstructProps) {
        super(scope, id);

        this.api = new apigateway.RestApi(this, `des-api-project${props.suffixDeveloper}`, {
            restApiName: `Api proyecto DES ${props.suffixDeveloper}`,
            binaryMediaTypes: ["image/*"],
        });

        const s3Integration = this.createS3Integration(props.bucketImagesName, props.suffixDeveloper);
        this.addS3Endpoint(this.api, s3Integration);

        this.addMethodApiLambda(this.api, 'send', 'POST', props.lambdaSendTask, props.suffixDeveloper, props.authorizer);
    }

    private createS3Integration(bucketImageName: string, suffixDeveloper: string) {
        const executeRole = new iam.Role(this, `api-gateway-s3-assume-role${suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
            roleName: `API-Gateway-S3-Integration-Role${suffixDeveloper}`,
        });

        executeRole.addToPolicy(
            new iam.PolicyStatement({
                actions: [
                    's3:PutObject',
                    "s3:ListBucket",
                    "s3:DeleteObject"
                ],
                resources: [
                    `arn:aws:s3:::${bucketImageName}`,
                    `arn:aws:s3:::${bucketImageName}/*`
                ],
            })
        );

        executeRole.addToPolicy(
            new iam.PolicyStatement({
                actions: ['lambda:*'],
                resources: [`*`],
            })
        );

        return new apigateway.AwsIntegration({
            service: "s3",
            integrationHttpMethod: "PUT",
            path: `${bucketImageName}/{folder}/{key}`,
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
                }
            }
        });
    }

    private addS3Endpoint(apiGateway: apigateway.RestApi, s3Integration: apigateway.AwsIntegration) {
        const resource = apiGateway.root
            .addResource("assets")
            .addResource("{folder}")
            .addResource("{key}");

        resource.addMethod('OPTIONS', new apigateway.MockIntegration({
            integrationResponses: [{
                statusCode: '200',
                responseParameters: {
                    'method.response.header.Access-Control-Allow-Headers': "'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token'",
                    'method.response.header.Access-Control-Allow-Origin': "'*'",
                    'method.response.header.Access-Control-Allow-Methods': "'OPTIONS,PUT'",
                },
            }],
            passthroughBehavior: apigateway.PassthroughBehavior.NEVER,
            requestTemplates: {
                "application/json": "{ \"statusCode\": 200 }"
            }
        }),
            {
                methodResponses: [{
                    statusCode: '200',
                    responseParameters: {
                        'method.response.header.Access-Control-Allow-Headers': true,
                        'method.response.header.Access-Control-Allow-Origin': true,
                        'method.response.header.Access-Control-Allow-Methods': true,
                    },
                }]
            }
        );

        resource.addMethod("PUT", s3Integration, {
            methodResponses: [
                {
                    statusCode: "200",
                    responseParameters: {
                        'method.response.header.Access-Control-Allow-Origin': true,
                    }
                },
            ],
            requestParameters: {
                "method.request.path.folder": true,
                "method.request.path.key": true,
                "method.request.header.Content-Type": true,
            }
        });
    }

    private addMethodApiLambda(api: apigateway.RestApi, resourceString: string, method: string, lambdaFunction: lambda.IFunction, suffixDeveloper: string, authorizer?: apigateway.IAuthorizer) {
        const resource = api.root.addResource(resourceString);

        resource.addMethod('OPTIONS', new apigateway.MockIntegration({
            integrationResponses: [{
                statusCode: '200',
                responseParameters: {
                    'method.response.header.Access-Control-Allow-Headers': "'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token'",
                    'method.response.header.Access-Control-Allow-Origin': "'*'",
                    'method.response.header.Access-Control-Allow-Methods': "'OPTIONS,POST'",
                },
            }],
            passthroughBehavior: apigateway.PassthroughBehavior.NEVER,
            requestTemplates: {
                "application/json": "{ \"statusCode\": 200 }"
            }
        }), {
            methodResponses: [{
                statusCode: '200',
                responseParameters: {
                    'method.response.header.Access-Control-Allow-Headers': true,
                    'method.response.header.Access-Control-Allow-Origin': true,
                    'method.response.header.Access-Control-Allow-Methods': true,
                },
            }]
        });

        const lambdaIntegration = new apigateway.LambdaIntegration(lambdaFunction, {
            proxy: true,
        });

        resource.addMethod(method, lambdaIntegration, {
            authorizer: authorizer
        });
    }
}