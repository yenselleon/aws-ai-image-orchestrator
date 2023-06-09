const AWS = require('aws-sdk');

const dynamodb = new AWS.DynamoDB.DocumentClient();
var lambda = new AWS.Lambda();

async function invokeLambda(lambdaFunction) {
    const params = {
        FunctionName: lambdaFunction,
        InvocationType: 'Event',
        Payload: JSON.stringify({})
    };

    return new Promise((resolve, reject) => {

        lambda.invoke(params, (err,data) => {
            if (err) {
                console.log(err, err.stack);
                reject(err);
            }
            else {
                console.log(data);
                resolve(data);
            }
        });     
    });
}

exports.handler = async (event) => {

    const tableName = process.env.TABLE_NAME
    const arn_lambda = process.env.ARN_LAMBDA

   await addConnection(event,tableName);
   console.log(`event = ${JSON.stringify(event)}`);
   await invokeLambda(arn_lambda);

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

