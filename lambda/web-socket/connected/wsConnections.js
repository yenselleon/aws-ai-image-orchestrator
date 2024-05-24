// const AWS = require('aws-sdk');
const { LambdaClient , InvokeCommand } = require("@aws-sdk/client-lambda");
const { DynamoDBClient, PutItemCommand } = require ("@aws-sdk/client-dynamodb");

// const dynamodb = new AWS.DynamoDB.DocumentClient();
// var lambda = new AWS.Lambda();



exports.handler = async (event) => {

    const tableName = process.env.TABLE_NAME
    const arn_lambda = process.env.ARN_LAMBDA

   const response = await addConnection(event,tableName);
   console.log(response);
   console.log(`event = ${JSON.stringify(event)}`);
   const result = await invoke(arn_lambda);
   console.log(`lambda invoke response:${result}`); 

    return { statusCode: 200 };
};

// async function addConnection(event,tableName) {
//     try {
//         await dynamodb.put({
//             TableName: tableName,
//             Item: {
//                 connectionId: event.requestContext.connectionId
//             }
//         }).promise();
//     } catch (err) {
//         console.log(err);
//         throw err;
//     }

// }

const addConnection = async (event,tableName ) => {
    const clientDynamo = new DynamoDBClient({})
    const input = {
        TableName: tableName,
        Item: {
            "connectionId":{
                S: event.requestContext.connectionId
            } 
        }
    }
    const command = new PutItemCommand(input);
    const response = await clientDynamo.send(command);
    return response 
}

// async function invokeLambda(lambdaFunction) {
//     const params = {
//         FunctionName: lambdaFunction,
//         InvocationType: 'Event',
//         Payload: JSON.stringify({})
//     };

//     return new Promise((resolve, reject) => {

//         LambdaClient.invoke(params, (err,data) => {
//             if (err) {
//                 console.log(err, err.stack);
//                 reject(err);
//             }
//             else {
//                 console.log(data);
//                 resolve(data);
//             }
//         });     
//     });
// }


const invoke = async ( lambdaFunction ) => {
    const client = new LambdaClient({});
    const command = new InvokeCommand({
      FunctionName: lambdaFunction,
      InvocationType:'Event',
      Payload: JSON.stringify({})
    });
    const response = await client.send(command);

    return response;
  };