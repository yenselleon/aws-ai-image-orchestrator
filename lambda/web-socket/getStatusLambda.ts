
const AWS = require('aws-sdk');

const stepFunctions = new AWS.StepFunctions();

export async function handler(event: any) {

  console.log(event);
  
  // const connectionId = event.requestContext.connectionId!;
  // const domainName = event.requestContext.domainName!;
  // const stage = event.requestContext.stage!;
  // const message = JSON.parse(event.body!);
  // const executionArn = message.executionArn;

  // try {
  //   // Obtiene el estado de la ejecución de la Step Function
  //   const response = await stepFunctions.describeExecution({
  //     executionArn
  //   }).promise();

  //   const status = response.status;

  //   // Envía el estado de la ejecución de la Step Function al cliente WebSocket
  //   const apigwManagementApi = new AWS.ApiGatewayManagementApi({
  //     apiVersion: Date.now(),
  //     endpoint: `https://${domainName}/${stage}`
  //   });

  //   await apigwManagementApi.postToConnection({
  //     ConnectionId: connectionId,
  //     Data: JSON.stringify({
  //       action: 'status',
  //       executionArn,
  //       status
  //     })
  //   }).promise();
  // } catch (error) {
  //   console.error(`Failed to get execution status: ${error}`);
  // }
}
