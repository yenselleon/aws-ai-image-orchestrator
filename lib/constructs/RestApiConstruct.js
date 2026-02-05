"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RestApiConstruct = void 0;
const constructs_1 = require("constructs");
const apigateway = require("aws-cdk-lib/aws-apigateway");
const iam = require("aws-cdk-lib/aws-iam");
class RestApiConstruct extends constructs_1.Construct {
    constructor(scope, id, props) {
        super(scope, id);
        this.api = new apigateway.RestApi(this, `des-api-project${props.suffixDeveloper}`, {
            restApiName: `Api proyecto DES ${props.suffixDeveloper}`,
            binaryMediaTypes: ["image/*"],
        });
        const s3Integration = this.createS3Integration(props.bucketImagesName, props.suffixDeveloper);
        this.addS3Endpoint(this.api, s3Integration);
        this.addMethodApiLambda(this.api, 'send', 'POST', props.lambdaSendTask, props.suffixDeveloper, props.authorizer);
    }
    createS3Integration(bucketImageName, suffixDeveloper) {
        const executeRole = new iam.Role(this, `api-gateway-s3-assume-role${suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
            roleName: `API-Gateway-S3-Integration-Role${suffixDeveloper}`,
        });
        executeRole.addToPolicy(new iam.PolicyStatement({
            actions: [
                's3:PutObject',
                "s3:ListBucket",
                "s3:DeleteObject"
            ],
            resources: [
                `arn:aws:s3:::${bucketImageName}`,
                `arn:aws:s3:::${bucketImageName}/*`
            ],
        }));
        executeRole.addToPolicy(new iam.PolicyStatement({
            actions: ['lambda:*'],
            resources: [`*`],
        }));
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
    addS3Endpoint(apiGateway, s3Integration) {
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
    addMethodApiLambda(api, resourceString, method, lambdaFunction, suffixDeveloper, authorizer) {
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
exports.RestApiConstruct = RestApiConstruct;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiUmVzdEFwaUNvbnN0cnVjdC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIlJlc3RBcGlDb25zdHJ1Y3QudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBQUEsMkNBQXVDO0FBRXZDLHlEQUF5RDtBQUV6RCwyQ0FBMkM7QUFTM0MsTUFBYSxnQkFBaUIsU0FBUSxzQkFBUztJQUczQyxZQUFZLEtBQWdCLEVBQUUsRUFBVSxFQUFFLEtBQTRCO1FBQ2xFLEtBQUssQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLENBQUM7UUFFakIsSUFBSSxDQUFDLEdBQUcsR0FBRyxJQUFJLFVBQVUsQ0FBQyxPQUFPLENBQUMsSUFBSSxFQUFFLGtCQUFrQixLQUFLLENBQUMsZUFBZSxFQUFFLEVBQUU7WUFDL0UsV0FBVyxFQUFFLG9CQUFvQixLQUFLLENBQUMsZUFBZSxFQUFFO1lBQ3hELGdCQUFnQixFQUFFLENBQUMsU0FBUyxDQUFDO1NBQ2hDLENBQUMsQ0FBQztRQUVILE1BQU0sYUFBYSxHQUFHLElBQUksQ0FBQyxtQkFBbUIsQ0FBQyxLQUFLLENBQUMsZ0JBQWdCLEVBQUUsS0FBSyxDQUFDLGVBQWUsQ0FBQyxDQUFDO1FBQzlGLElBQUksQ0FBQyxhQUFhLENBQUMsSUFBSSxDQUFDLEdBQUcsRUFBRSxhQUFhLENBQUMsQ0FBQztRQUU1QyxJQUFJLENBQUMsa0JBQWtCLENBQUMsSUFBSSxDQUFDLEdBQUcsRUFBRSxNQUFNLEVBQUUsTUFBTSxFQUFFLEtBQUssQ0FBQyxjQUFjLEVBQUUsS0FBSyxDQUFDLGVBQWUsRUFBRSxLQUFLLENBQUMsVUFBVSxDQUFDLENBQUM7SUFDckgsQ0FBQztJQUVPLG1CQUFtQixDQUFDLGVBQXVCLEVBQUUsZUFBdUI7UUFDeEUsTUFBTSxXQUFXLEdBQUcsSUFBSSxHQUFHLENBQUMsSUFBSSxDQUFDLElBQUksRUFBRSw2QkFBNkIsZUFBZSxFQUFFLEVBQUU7WUFDbkYsU0FBUyxFQUFFLElBQUksR0FBRyxDQUFDLGdCQUFnQixDQUFDLDBCQUEwQixDQUFDO1lBQy9ELFFBQVEsRUFBRSxrQ0FBa0MsZUFBZSxFQUFFO1NBQ2hFLENBQUMsQ0FBQztRQUVILFdBQVcsQ0FBQyxXQUFXLENBQ25CLElBQUksR0FBRyxDQUFDLGVBQWUsQ0FBQztZQUNwQixPQUFPLEVBQUU7Z0JBQ0wsY0FBYztnQkFDZCxlQUFlO2dCQUNmLGlCQUFpQjthQUNwQjtZQUNELFNBQVMsRUFBRTtnQkFDUCxnQkFBZ0IsZUFBZSxFQUFFO2dCQUNqQyxnQkFBZ0IsZUFBZSxJQUFJO2FBQ3RDO1NBQ0osQ0FBQyxDQUNMLENBQUM7UUFFRixXQUFXLENBQUMsV0FBVyxDQUNuQixJQUFJLEdBQUcsQ0FBQyxlQUFlLENBQUM7WUFDcEIsT0FBTyxFQUFFLENBQUMsVUFBVSxDQUFDO1lBQ3JCLFNBQVMsRUFBRSxDQUFDLEdBQUcsQ0FBQztTQUNuQixDQUFDLENBQ0wsQ0FBQztRQUVGLE9BQU8sSUFBSSxVQUFVLENBQUMsY0FBYyxDQUFDO1lBQ2pDLE9BQU8sRUFBRSxJQUFJO1lBQ2IscUJBQXFCLEVBQUUsS0FBSztZQUM1QixJQUFJLEVBQUUsR0FBRyxlQUFlLGlCQUFpQjtZQUN6QyxPQUFPLEVBQUU7Z0JBQ0wsZUFBZSxFQUFFLFdBQVc7Z0JBQzVCLG9CQUFvQixFQUFFO29CQUNsQjt3QkFDSSxVQUFVLEVBQUUsS0FBSztxQkFDcEI7aUJBQ0o7Z0JBQ0QsaUJBQWlCLEVBQUU7b0JBQ2YsaUNBQWlDLEVBQUUsNEJBQTRCO29CQUMvRCw4QkFBOEIsRUFBRSx5QkFBeUI7aUJBQzVEO2FBQ0o7U0FDSixDQUFDLENBQUM7SUFDUCxDQUFDO0lBRU8sYUFBYSxDQUFDLFVBQThCLEVBQUUsYUFBd0M7UUFDMUYsTUFBTSxRQUFRLEdBQUcsVUFBVSxDQUFDLElBQUk7YUFDM0IsV0FBVyxDQUFDLFFBQVEsQ0FBQzthQUNyQixXQUFXLENBQUMsVUFBVSxDQUFDO2FBQ3ZCLFdBQVcsQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUUxQixRQUFRLENBQUMsU0FBUyxDQUFDLFNBQVMsRUFBRSxJQUFJLFVBQVUsQ0FBQyxlQUFlLENBQUM7WUFDekQsb0JBQW9CLEVBQUUsQ0FBQztvQkFDbkIsVUFBVSxFQUFFLEtBQUs7b0JBQ2pCLGtCQUFrQixFQUFFO3dCQUNoQixxREFBcUQsRUFBRSx3RUFBd0U7d0JBQy9ILG9EQUFvRCxFQUFFLEtBQUs7d0JBQzNELHFEQUFxRCxFQUFFLGVBQWU7cUJBQ3pFO2lCQUNKLENBQUM7WUFDRixtQkFBbUIsRUFBRSxVQUFVLENBQUMsbUJBQW1CLENBQUMsS0FBSztZQUN6RCxnQkFBZ0IsRUFBRTtnQkFDZCxrQkFBa0IsRUFBRSx5QkFBeUI7YUFDaEQ7U0FDSixDQUFDLEVBQ0U7WUFDSSxlQUFlLEVBQUUsQ0FBQztvQkFDZCxVQUFVLEVBQUUsS0FBSztvQkFDakIsa0JBQWtCLEVBQUU7d0JBQ2hCLHFEQUFxRCxFQUFFLElBQUk7d0JBQzNELG9EQUFvRCxFQUFFLElBQUk7d0JBQzFELHFEQUFxRCxFQUFFLElBQUk7cUJBQzlEO2lCQUNKLENBQUM7U0FDTCxDQUNKLENBQUM7UUFFRixRQUFRLENBQUMsU0FBUyxDQUFDLEtBQUssRUFBRSxhQUFhLEVBQUU7WUFDckMsZUFBZSxFQUFFO2dCQUNiO29CQUNJLFVBQVUsRUFBRSxLQUFLO29CQUNqQixrQkFBa0IsRUFBRTt3QkFDaEIsb0RBQW9ELEVBQUUsSUFBSTtxQkFDN0Q7aUJBQ0o7YUFDSjtZQUNELGlCQUFpQixFQUFFO2dCQUNmLDRCQUE0QixFQUFFLElBQUk7Z0JBQ2xDLHlCQUF5QixFQUFFLElBQUk7Z0JBQy9CLG9DQUFvQyxFQUFFLElBQUk7YUFDN0M7U0FDSixDQUFDLENBQUM7SUFDUCxDQUFDO0lBRU8sa0JBQWtCLENBQUMsR0FBdUIsRUFBRSxjQUFzQixFQUFFLE1BQWMsRUFBRSxjQUFnQyxFQUFFLGVBQXVCLEVBQUUsVUFBbUM7UUFDdEwsTUFBTSxRQUFRLEdBQUcsR0FBRyxDQUFDLElBQUksQ0FBQyxXQUFXLENBQUMsY0FBYyxDQUFDLENBQUM7UUFFdEQsUUFBUSxDQUFDLFNBQVMsQ0FBQyxTQUFTLEVBQUUsSUFBSSxVQUFVLENBQUMsZUFBZSxDQUFDO1lBQ3pELG9CQUFvQixFQUFFLENBQUM7b0JBQ25CLFVBQVUsRUFBRSxLQUFLO29CQUNqQixrQkFBa0IsRUFBRTt3QkFDaEIscURBQXFELEVBQUUsd0VBQXdFO3dCQUMvSCxvREFBb0QsRUFBRSxLQUFLO3dCQUMzRCxxREFBcUQsRUFBRSxnQkFBZ0I7cUJBQzFFO2lCQUNKLENBQUM7WUFDRixtQkFBbUIsRUFBRSxVQUFVLENBQUMsbUJBQW1CLENBQUMsS0FBSztZQUN6RCxnQkFBZ0IsRUFBRTtnQkFDZCxrQkFBa0IsRUFBRSx5QkFBeUI7YUFDaEQ7U0FDSixDQUFDLEVBQUU7WUFDQSxlQUFlLEVBQUUsQ0FBQztvQkFDZCxVQUFVLEVBQUUsS0FBSztvQkFDakIsa0JBQWtCLEVBQUU7d0JBQ2hCLHFEQUFxRCxFQUFFLElBQUk7d0JBQzNELG9EQUFvRCxFQUFFLElBQUk7d0JBQzFELHFEQUFxRCxFQUFFLElBQUk7cUJBQzlEO2lCQUNKLENBQUM7U0FDTCxDQUFDLENBQUM7UUFFSCxNQUFNLGlCQUFpQixHQUFHLElBQUksVUFBVSxDQUFDLGlCQUFpQixDQUFDLGNBQWMsRUFBRTtZQUN2RSxLQUFLLEVBQUUsSUFBSTtTQUNkLENBQUMsQ0FBQztRQUVILFFBQVEsQ0FBQyxTQUFTLENBQUMsTUFBTSxFQUFFLGlCQUFpQixFQUFFO1lBQzFDLFVBQVUsRUFBRSxVQUFVO1NBQ3pCLENBQUMsQ0FBQztJQUNQLENBQUM7Q0FDSjtBQW5KRCw0Q0FtSkMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBDb25zdHJ1Y3QgfSBmcm9tICdjb25zdHJ1Y3RzJztcbmltcG9ydCAqIGFzIGNkayBmcm9tICdhd3MtY2RrLWxpYic7XG5pbXBvcnQgKiBhcyBhcGlnYXRld2F5IGZyb20gJ2F3cy1jZGstbGliL2F3cy1hcGlnYXRld2F5JztcbmltcG9ydCAqIGFzIGxhbWJkYSBmcm9tICdhd3MtY2RrLWxpYi9hd3MtbGFtYmRhJztcbmltcG9ydCAqIGFzIGlhbSBmcm9tICdhd3MtY2RrLWxpYi9hd3MtaWFtJztcblxuZXhwb3J0IGludGVyZmFjZSBSZXN0QXBpQ29uc3RydWN0UHJvcHMge1xuICAgIGJ1Y2tldEltYWdlc05hbWU6IHN0cmluZztcbiAgICBzdWZmaXhEZXZlbG9wZXI6IHN0cmluZztcbiAgICBsYW1iZGFTZW5kVGFzazogbGFtYmRhLklGdW5jdGlvbjtcbiAgICBhdXRob3JpemVyPzogYXBpZ2F0ZXdheS5JQXV0aG9yaXplcjtcbn1cblxuZXhwb3J0IGNsYXNzIFJlc3RBcGlDb25zdHJ1Y3QgZXh0ZW5kcyBDb25zdHJ1Y3Qge1xuICAgIHB1YmxpYyByZWFkb25seSBhcGk6IGFwaWdhdGV3YXkuUmVzdEFwaTtcblxuICAgIGNvbnN0cnVjdG9yKHNjb3BlOiBDb25zdHJ1Y3QsIGlkOiBzdHJpbmcsIHByb3BzOiBSZXN0QXBpQ29uc3RydWN0UHJvcHMpIHtcbiAgICAgICAgc3VwZXIoc2NvcGUsIGlkKTtcblxuICAgICAgICB0aGlzLmFwaSA9IG5ldyBhcGlnYXRld2F5LlJlc3RBcGkodGhpcywgYGRlcy1hcGktcHJvamVjdCR7cHJvcHMuc3VmZml4RGV2ZWxvcGVyfWAsIHtcbiAgICAgICAgICAgIHJlc3RBcGlOYW1lOiBgQXBpIHByb3llY3RvIERFUyAke3Byb3BzLnN1ZmZpeERldmVsb3Blcn1gLFxuICAgICAgICAgICAgYmluYXJ5TWVkaWFUeXBlczogW1wiaW1hZ2UvKlwiXSxcbiAgICAgICAgfSk7XG5cbiAgICAgICAgY29uc3QgczNJbnRlZ3JhdGlvbiA9IHRoaXMuY3JlYXRlUzNJbnRlZ3JhdGlvbihwcm9wcy5idWNrZXRJbWFnZXNOYW1lLCBwcm9wcy5zdWZmaXhEZXZlbG9wZXIpO1xuICAgICAgICB0aGlzLmFkZFMzRW5kcG9pbnQodGhpcy5hcGksIHMzSW50ZWdyYXRpb24pO1xuXG4gICAgICAgIHRoaXMuYWRkTWV0aG9kQXBpTGFtYmRhKHRoaXMuYXBpLCAnc2VuZCcsICdQT1NUJywgcHJvcHMubGFtYmRhU2VuZFRhc2ssIHByb3BzLnN1ZmZpeERldmVsb3BlciwgcHJvcHMuYXV0aG9yaXplcik7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBjcmVhdGVTM0ludGVncmF0aW9uKGJ1Y2tldEltYWdlTmFtZTogc3RyaW5nLCBzdWZmaXhEZXZlbG9wZXI6IHN0cmluZykge1xuICAgICAgICBjb25zdCBleGVjdXRlUm9sZSA9IG5ldyBpYW0uUm9sZSh0aGlzLCBgYXBpLWdhdGV3YXktczMtYXNzdW1lLXJvbGUke3N1ZmZpeERldmVsb3Blcn1gLCB7XG4gICAgICAgICAgICBhc3N1bWVkQnk6IG5ldyBpYW0uU2VydmljZVByaW5jaXBhbChcImFwaWdhdGV3YXkuYW1hem9uYXdzLmNvbVwiKSxcbiAgICAgICAgICAgIHJvbGVOYW1lOiBgQVBJLUdhdGV3YXktUzMtSW50ZWdyYXRpb24tUm9sZSR7c3VmZml4RGV2ZWxvcGVyfWAsXG4gICAgICAgIH0pO1xuXG4gICAgICAgIGV4ZWN1dGVSb2xlLmFkZFRvUG9saWN5KFxuICAgICAgICAgICAgbmV3IGlhbS5Qb2xpY3lTdGF0ZW1lbnQoe1xuICAgICAgICAgICAgICAgIGFjdGlvbnM6IFtcbiAgICAgICAgICAgICAgICAgICAgJ3MzOlB1dE9iamVjdCcsXG4gICAgICAgICAgICAgICAgICAgIFwiczM6TGlzdEJ1Y2tldFwiLFxuICAgICAgICAgICAgICAgICAgICBcInMzOkRlbGV0ZU9iamVjdFwiXG4gICAgICAgICAgICAgICAgXSxcbiAgICAgICAgICAgICAgICByZXNvdXJjZXM6IFtcbiAgICAgICAgICAgICAgICAgICAgYGFybjphd3M6czM6Ojoke2J1Y2tldEltYWdlTmFtZX1gLFxuICAgICAgICAgICAgICAgICAgICBgYXJuOmF3czpzMzo6OiR7YnVja2V0SW1hZ2VOYW1lfS8qYFxuICAgICAgICAgICAgICAgIF0sXG4gICAgICAgICAgICB9KVxuICAgICAgICApO1xuXG4gICAgICAgIGV4ZWN1dGVSb2xlLmFkZFRvUG9saWN5KFxuICAgICAgICAgICAgbmV3IGlhbS5Qb2xpY3lTdGF0ZW1lbnQoe1xuICAgICAgICAgICAgICAgIGFjdGlvbnM6IFsnbGFtYmRhOionXSxcbiAgICAgICAgICAgICAgICByZXNvdXJjZXM6IFtgKmBdLFxuICAgICAgICAgICAgfSlcbiAgICAgICAgKTtcblxuICAgICAgICByZXR1cm4gbmV3IGFwaWdhdGV3YXkuQXdzSW50ZWdyYXRpb24oe1xuICAgICAgICAgICAgc2VydmljZTogXCJzM1wiLFxuICAgICAgICAgICAgaW50ZWdyYXRpb25IdHRwTWV0aG9kOiBcIlBVVFwiLFxuICAgICAgICAgICAgcGF0aDogYCR7YnVja2V0SW1hZ2VOYW1lfS97Zm9sZGVyfS97a2V5fWAsXG4gICAgICAgICAgICBvcHRpb25zOiB7XG4gICAgICAgICAgICAgICAgY3JlZGVudGlhbHNSb2xlOiBleGVjdXRlUm9sZSxcbiAgICAgICAgICAgICAgICBpbnRlZ3JhdGlvblJlc3BvbnNlczogW1xuICAgICAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICAgICAgICBzdGF0dXNDb2RlOiBcIjIwMFwiLFxuICAgICAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgIF0sXG4gICAgICAgICAgICAgICAgcmVxdWVzdFBhcmFtZXRlcnM6IHtcbiAgICAgICAgICAgICAgICAgICAgXCJpbnRlZ3JhdGlvbi5yZXF1ZXN0LnBhdGguZm9sZGVyXCI6IFwibWV0aG9kLnJlcXVlc3QucGF0aC5mb2xkZXJcIixcbiAgICAgICAgICAgICAgICAgICAgXCJpbnRlZ3JhdGlvbi5yZXF1ZXN0LnBhdGgua2V5XCI6IFwibWV0aG9kLnJlcXVlc3QucGF0aC5rZXlcIixcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgIH1cblxuICAgIHByaXZhdGUgYWRkUzNFbmRwb2ludChhcGlHYXRld2F5OiBhcGlnYXRld2F5LlJlc3RBcGksIHMzSW50ZWdyYXRpb246IGFwaWdhdGV3YXkuQXdzSW50ZWdyYXRpb24pIHtcbiAgICAgICAgY29uc3QgcmVzb3VyY2UgPSBhcGlHYXRld2F5LnJvb3RcbiAgICAgICAgICAgIC5hZGRSZXNvdXJjZShcImFzc2V0c1wiKVxuICAgICAgICAgICAgLmFkZFJlc291cmNlKFwie2ZvbGRlcn1cIilcbiAgICAgICAgICAgIC5hZGRSZXNvdXJjZShcIntrZXl9XCIpO1xuXG4gICAgICAgIHJlc291cmNlLmFkZE1ldGhvZCgnT1BUSU9OUycsIG5ldyBhcGlnYXRld2F5Lk1vY2tJbnRlZ3JhdGlvbih7XG4gICAgICAgICAgICBpbnRlZ3JhdGlvblJlc3BvbnNlczogW3tcbiAgICAgICAgICAgICAgICBzdGF0dXNDb2RlOiAnMjAwJyxcbiAgICAgICAgICAgICAgICByZXNwb25zZVBhcmFtZXRlcnM6IHtcbiAgICAgICAgICAgICAgICAgICAgJ21ldGhvZC5yZXNwb25zZS5oZWFkZXIuQWNjZXNzLUNvbnRyb2wtQWxsb3ctSGVhZGVycyc6IFwiJ0NvbnRlbnQtVHlwZSxYLUFtei1EYXRlLEF1dGhvcml6YXRpb24sWC1BcGktS2V5LFgtQW16LVNlY3VyaXR5LVRva2VuJ1wiLFxuICAgICAgICAgICAgICAgICAgICAnbWV0aG9kLnJlc3BvbnNlLmhlYWRlci5BY2Nlc3MtQ29udHJvbC1BbGxvdy1PcmlnaW4nOiBcIicqJ1wiLFxuICAgICAgICAgICAgICAgICAgICAnbWV0aG9kLnJlc3BvbnNlLmhlYWRlci5BY2Nlc3MtQ29udHJvbC1BbGxvdy1NZXRob2RzJzogXCInT1BUSU9OUyxQVVQnXCIsXG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIH1dLFxuICAgICAgICAgICAgcGFzc3Rocm91Z2hCZWhhdmlvcjogYXBpZ2F0ZXdheS5QYXNzdGhyb3VnaEJlaGF2aW9yLk5FVkVSLFxuICAgICAgICAgICAgcmVxdWVzdFRlbXBsYXRlczoge1xuICAgICAgICAgICAgICAgIFwiYXBwbGljYXRpb24vanNvblwiOiBcInsgXFxcInN0YXR1c0NvZGVcXFwiOiAyMDAgfVwiXG4gICAgICAgICAgICB9XG4gICAgICAgIH0pLFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgIG1ldGhvZFJlc3BvbnNlczogW3tcbiAgICAgICAgICAgICAgICAgICAgc3RhdHVzQ29kZTogJzIwMCcsXG4gICAgICAgICAgICAgICAgICAgIHJlc3BvbnNlUGFyYW1ldGVyczoge1xuICAgICAgICAgICAgICAgICAgICAgICAgJ21ldGhvZC5yZXNwb25zZS5oZWFkZXIuQWNjZXNzLUNvbnRyb2wtQWxsb3ctSGVhZGVycyc6IHRydWUsXG4gICAgICAgICAgICAgICAgICAgICAgICAnbWV0aG9kLnJlc3BvbnNlLmhlYWRlci5BY2Nlc3MtQ29udHJvbC1BbGxvdy1PcmlnaW4nOiB0cnVlLFxuICAgICAgICAgICAgICAgICAgICAgICAgJ21ldGhvZC5yZXNwb25zZS5oZWFkZXIuQWNjZXNzLUNvbnRyb2wtQWxsb3ctTWV0aG9kcyc6IHRydWUsXG4gICAgICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgfV1cbiAgICAgICAgICAgIH1cbiAgICAgICAgKTtcblxuICAgICAgICByZXNvdXJjZS5hZGRNZXRob2QoXCJQVVRcIiwgczNJbnRlZ3JhdGlvbiwge1xuICAgICAgICAgICAgbWV0aG9kUmVzcG9uc2VzOiBbXG4gICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgICBzdGF0dXNDb2RlOiBcIjIwMFwiLFxuICAgICAgICAgICAgICAgICAgICByZXNwb25zZVBhcmFtZXRlcnM6IHtcbiAgICAgICAgICAgICAgICAgICAgICAgICdtZXRob2QucmVzcG9uc2UuaGVhZGVyLkFjY2Vzcy1Db250cm9sLUFsbG93LU9yaWdpbic6IHRydWUsXG4gICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgXSxcbiAgICAgICAgICAgIHJlcXVlc3RQYXJhbWV0ZXJzOiB7XG4gICAgICAgICAgICAgICAgXCJtZXRob2QucmVxdWVzdC5wYXRoLmZvbGRlclwiOiB0cnVlLFxuICAgICAgICAgICAgICAgIFwibWV0aG9kLnJlcXVlc3QucGF0aC5rZXlcIjogdHJ1ZSxcbiAgICAgICAgICAgICAgICBcIm1ldGhvZC5yZXF1ZXN0LmhlYWRlci5Db250ZW50LVR5cGVcIjogdHJ1ZSxcbiAgICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgcHJpdmF0ZSBhZGRNZXRob2RBcGlMYW1iZGEoYXBpOiBhcGlnYXRld2F5LlJlc3RBcGksIHJlc291cmNlU3RyaW5nOiBzdHJpbmcsIG1ldGhvZDogc3RyaW5nLCBsYW1iZGFGdW5jdGlvbjogbGFtYmRhLklGdW5jdGlvbiwgc3VmZml4RGV2ZWxvcGVyOiBzdHJpbmcsIGF1dGhvcml6ZXI/OiBhcGlnYXRld2F5LklBdXRob3JpemVyKSB7XG4gICAgICAgIGNvbnN0IHJlc291cmNlID0gYXBpLnJvb3QuYWRkUmVzb3VyY2UocmVzb3VyY2VTdHJpbmcpO1xuXG4gICAgICAgIHJlc291cmNlLmFkZE1ldGhvZCgnT1BUSU9OUycsIG5ldyBhcGlnYXRld2F5Lk1vY2tJbnRlZ3JhdGlvbih7XG4gICAgICAgICAgICBpbnRlZ3JhdGlvblJlc3BvbnNlczogW3tcbiAgICAgICAgICAgICAgICBzdGF0dXNDb2RlOiAnMjAwJyxcbiAgICAgICAgICAgICAgICByZXNwb25zZVBhcmFtZXRlcnM6IHtcbiAgICAgICAgICAgICAgICAgICAgJ21ldGhvZC5yZXNwb25zZS5oZWFkZXIuQWNjZXNzLUNvbnRyb2wtQWxsb3ctSGVhZGVycyc6IFwiJ0NvbnRlbnQtVHlwZSxYLUFtei1EYXRlLEF1dGhvcml6YXRpb24sWC1BcGktS2V5LFgtQW16LVNlY3VyaXR5LVRva2VuJ1wiLFxuICAgICAgICAgICAgICAgICAgICAnbWV0aG9kLnJlc3BvbnNlLmhlYWRlci5BY2Nlc3MtQ29udHJvbC1BbGxvdy1PcmlnaW4nOiBcIicqJ1wiLFxuICAgICAgICAgICAgICAgICAgICAnbWV0aG9kLnJlc3BvbnNlLmhlYWRlci5BY2Nlc3MtQ29udHJvbC1BbGxvdy1NZXRob2RzJzogXCInT1BUSU9OUyxQT1NUJ1wiLFxuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB9XSxcbiAgICAgICAgICAgIHBhc3N0aHJvdWdoQmVoYXZpb3I6IGFwaWdhdGV3YXkuUGFzc3Rocm91Z2hCZWhhdmlvci5ORVZFUixcbiAgICAgICAgICAgIHJlcXVlc3RUZW1wbGF0ZXM6IHtcbiAgICAgICAgICAgICAgICBcImFwcGxpY2F0aW9uL2pzb25cIjogXCJ7IFxcXCJzdGF0dXNDb2RlXFxcIjogMjAwIH1cIlxuICAgICAgICAgICAgfVxuICAgICAgICB9KSwge1xuICAgICAgICAgICAgbWV0aG9kUmVzcG9uc2VzOiBbe1xuICAgICAgICAgICAgICAgIHN0YXR1c0NvZGU6ICcyMDAnLFxuICAgICAgICAgICAgICAgIHJlc3BvbnNlUGFyYW1ldGVyczoge1xuICAgICAgICAgICAgICAgICAgICAnbWV0aG9kLnJlc3BvbnNlLmhlYWRlci5BY2Nlc3MtQ29udHJvbC1BbGxvdy1IZWFkZXJzJzogdHJ1ZSxcbiAgICAgICAgICAgICAgICAgICAgJ21ldGhvZC5yZXNwb25zZS5oZWFkZXIuQWNjZXNzLUNvbnRyb2wtQWxsb3ctT3JpZ2luJzogdHJ1ZSxcbiAgICAgICAgICAgICAgICAgICAgJ21ldGhvZC5yZXNwb25zZS5oZWFkZXIuQWNjZXNzLUNvbnRyb2wtQWxsb3ctTWV0aG9kcyc6IHRydWUsXG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIH1dXG4gICAgICAgIH0pO1xuXG4gICAgICAgIGNvbnN0IGxhbWJkYUludGVncmF0aW9uID0gbmV3IGFwaWdhdGV3YXkuTGFtYmRhSW50ZWdyYXRpb24obGFtYmRhRnVuY3Rpb24sIHtcbiAgICAgICAgICAgIHByb3h5OiB0cnVlLFxuICAgICAgICB9KTtcblxuICAgICAgICByZXNvdXJjZS5hZGRNZXRob2QobWV0aG9kLCBsYW1iZGFJbnRlZ3JhdGlvbiwge1xuICAgICAgICAgICAgYXV0aG9yaXplcjogYXV0aG9yaXplclxuICAgICAgICB9KTtcbiAgICB9XG59Il19