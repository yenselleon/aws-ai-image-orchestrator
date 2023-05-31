const AWS = require('aws-sdk');

const dynamodb = new AWS.DynamoDB.DocumentClient();


exports.handler = async (event) => {

  const endpoint = process.env.ENDPOINT;
  const tableName = process.env.TABLE_STATUS;
  const tableConnections = process.env.TABLE_CONNECTIONS;

  const scanStatus = await runScan(tableName);

  const connections = await ScanConnections(tableConnections);

  console.log(connections)

  const data = {
    'status': scanStatus,
    'users': []
  }
  await broadcastMessage(JSON.stringify(data), endpoint, connections);

  return { statusCode: 200 };
};

async function runScan(tableName) {

  const params = {
    TableName: tableName,
    FilterExpression: '#status_process_id > :status_process_min',
    ExpressionAttributeNames: {
      '#status_process_id': 'status_process_id'
    },
    ExpressionAttributeValues: {
      ':status_process_min': 0,

    }
  };

  const response = await dynamodb.scan(params).promise();
  const items = response.Items;

  return items
}

async function ScanConnections(tableConnections) {


  const params = {
    TableName: tableConnections
  };

  const response = await dynamodb.scan(params).promise();
  const items = response.Items;

  return items
}

async function broadcastMessage(message, endpoint, connections) {
  const AWS = require('aws-sdk');
  const apigwManagementApi = new AWS.ApiGatewayManagementApi({
    apiVersion: '2018-11-29',
    endpoint: endpoint
  });


  const promises = connections.map(async ({ connectionId }) => {
    return apigwManagementApi.postToConnection({ ConnectionId: connectionId, Data: message }).promise();
  })

  await Promise.all(promises);

}