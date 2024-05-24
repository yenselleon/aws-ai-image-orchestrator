const { DynamoDBClient, DeleteItemCommand } = require("@aws-sdk/client-dynamodb");


exports.handler = async (event) => {

    const tableName = process.env.TABLE_NAME

    await deleteConnection(event, tableName)
    console.log(`event = ${JSON.stringify(event)}`);

    return { statusCode: 200 };
};

// async function deleteConnection(event,tableName) {
//     try {
//         await dynamodb.delete({
//             TableName: tableName,
//             Key: {
//                 connectionId: event.requestContext.connectionId
//             }
//         }).promise();
//     } catch (err) {
//         console.log(err);
//         throw err;
//     }

// }

const deleteConnection = async (event, tableName) => {
    const docClient = new DynamoDBClient({})

    const command = new DeleteItemCommand({
        TableName: tableName,
        Key: {
            "connectionId": {
                S: event.requestContext.connectionId,
            },
        }
    });

    const response = await docClient.send(command);
    console.log(response);
    return response;
};



