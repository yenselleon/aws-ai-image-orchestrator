const AWS = require('aws-sdk');

const dynamodb = new AWS.DynamoDB.DocumentClient();


exports.handler = async (event) => {

  const endpoint = process.env.ENDPOINT;

  const scanStatus = await runScan();
  const data = {
    'status':scanStatus,
    'users': []
  }
  await broadcastMessage(JSON.stringify(data), endpoint);

  return { statusCode: 200 };
};

async function runScan() {
  const tableName = 'table-des';
    
    const params = {
      TableName: tableName,
      FilterExpression: '#status_process_id > :status_process_min',
      ExpressionAttributeNames: {
        '#status_process_id' : 'status_process_id'
      },
      ExpressionAttributeValues: {
        ':status_process_min': 0 ,
        
      }
    };

    const response = await dynamodb.scan(params).promise();
    const items = response.Items;
    
    return items 
}

async function broadcastMessage(message, endpoint) {
  const AWS = require('aws-sdk');
  const apigwManagementApi = new AWS.ApiGatewayManagementApi({
    apiVersion: '2018-11-29',
    endpoint: endpoint
  });

    try {
      await apigwManagementApi.postToConnection({ ConnectionId: "FfXUOexBjoECEXQw", Data: message }).promise();
    } catch (e) {
      if (e.statusCode === 410) {
        console.log(`Found stale connection, deleting ${"FfXUOexBjoECEXQ="}`);
        await apigwManagementApi.deleteConnection({ ConnectionId: "FfXUOexBjoECEXQ=" }).promise();
      } else {
        throw e;
      }
    };

}