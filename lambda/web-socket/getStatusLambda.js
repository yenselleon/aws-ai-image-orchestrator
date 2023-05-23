const AWS = require('aws-sdk');

const dynamodb = new AWS.DynamoDB.DocumentClient();


exports.handler = async (event) => {
  try {
    const statusId = 0; 
    const tableName = "table-des-daquino";
    
    const params = {
      TableName: tableName,
      FilterExpression: 'status_process_id <> :statusId',
      ExpressionAttributeValues: {
        ':statusId': statusId
      }
    };

    const response = await dynamodb.scan(params).promise();
    const items = response.Items;

    return items;
  } catch (error) {
    console.error(error);
    throw error;
  }
};