const AWS = require('aws-sdk');

const dynamodb = new AWS.DynamoDB.DocumentClient();


exports.handler = async (event) => {

    const tableName = process.env.TABLE_NAME

   await addConnection(event,tableName)
   console.log(`event = ${JSON.stringify(event)}`);

    return { statusCode: 200 };
};

async function addConnection(event,tableName) {
    try {
        await dynamodb.put({
            TableName: tableName,
            Item: {
                connectionId: event.requestContext.connectionId
            }
        }).promise();
    } catch (err) {
        console.log(err);
        throw err;
    }

}

