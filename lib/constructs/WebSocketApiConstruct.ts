import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as apigatewayv2 from 'aws-cdk-lib/aws-apigatewayv2';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';

export interface WebSocketApiConstructProps {
    suffixDeveloper: string;
}

export class WebSocketApiConstruct extends Construct {
    public readonly api: apigatewayv2.CfnApi;

    constructor(scope: Construct, id: string, props: WebSocketApiConstructProps) {
        super(scope, id);

        this.api = new apigatewayv2.CfnApi(this, `WebSocketApiV1${props.suffixDeveloper}`, {
            name: `WebSocketApiV1${props.suffixDeveloper}`,
            protocolType: `WEBSOCKET`,
            routeSelectionExpression: '$request.body.action',
        });
    }

    public addRoutes(lambdaGetStatus: lambda.IFunction, lambdaConnectionsWs: lambda.IFunction, lambdaDeleteConnections: lambda.IFunction, suffixDeveloper: string) {
        const roleToinvokeLambdaWs = this.createPermissonToInvokeLambda(
            lambdaGetStatus,
            lambdaConnectionsWs,
            lambdaDeleteConnections,
            suffixDeveloper
        );

        const connectedIntegration = this.lambdaIntegrationWebSocket(this.api, lambdaConnectionsWs, suffixDeveloper, roleToinvokeLambdaWs, 'connectedIntegracion');
        const defaultIntegration = this.lambdaIntegrationWebSocket(this.api, lambdaGetStatus, suffixDeveloper, roleToinvokeLambdaWs, 'defaultIntegracion');
        const disconnectIntegration = this.lambdaIntegrationWebSocket(this.api, lambdaDeleteConnections, suffixDeveloper, roleToinvokeLambdaWs, 'disconnectIntegracion');

        const deployment = new apigatewayv2.CfnDeployment(this, `Deployment${suffixDeveloper}`, {
            apiId: this.api.ref,
        });

        const connectRoute = new apigatewayv2.CfnRoute(this, `ConnectRoute${suffixDeveloper}`, {
            apiId: this.api.ref,
            routeKey: "$connect",
            target: `integrations/${connectedIntegration.ref}`,
        });

        const disconnectRoute = new apigatewayv2.CfnRoute(this, `DisconnectRoute${suffixDeveloper}`, {
            apiId: this.api.ref,
            routeKey: "$disconnect",
            target: `integrations/${disconnectIntegration.ref}`,
        });

        const defaultRoute = new apigatewayv2.CfnRoute(this, `DefaultRoute${suffixDeveloper}`, {
            apiId: this.api.ref,
            routeKey: 'DEFAULT',
            target: `integrations/${defaultIntegration.ref}`,
        });

        deployment.node.addDependency(connectRoute);
        deployment.node.addDependency(disconnectRoute);
        deployment.node.addDependency(defaultRoute);

        new apigatewayv2.CfnStage(this, `WebSocketStage${suffixDeveloper}`, {
            apiId: this.api.ref,
            deploymentId: deployment.ref,
            stageName: 'dev',
            autoDeploy: true,
        });
    }

    private lambdaIntegrationWebSocket(websocketApi: apigatewayv2.CfnApi, websocketHandler: lambda.IFunction, suffixDeveloper: string, role: iam.Role, name: string) {
        return new apigatewayv2.CfnIntegration(this, `${name}${suffixDeveloper}`, {
            apiId: websocketApi.ref,
            integrationType: 'AWS_PROXY',
            integrationUri: `arn:${cdk.Aws.PARTITION}:apigateway:${cdk.Aws.REGION}:lambda:path/2015-03-31/functions/${websocketHandler.functionArn}/invocations`,
            credentialsArn: role.roleArn,
        });
    }

    private createPermissonToInvokeLambda(connected: lambda.IFunction, broadcast: lambda.IFunction, disconnected: lambda.IFunction, suffixDeveloper: string,) {
        const role = new iam.Role(this, `apigateway-role-ws-invoke-lambda${suffixDeveloper}`, {
            assumedBy: new iam.ServicePrincipal("apigateway.amazonaws.com"),
            roleName: `apigateway-role-ws-invoke-lambda${suffixDeveloper}`,
            description: 'Rol para función que el websocket pueda invocar las lambdas.'
        });

        role.addToPolicy(
            new iam.PolicyStatement({
                effect: iam.Effect.ALLOW,
                actions: ['lambda:InvokeFunction'],
                resources: [
                    connected.functionArn,
                    disconnected.functionArn,
                    broadcast.functionArn
                ]
            }));

        return role;
    }
}
