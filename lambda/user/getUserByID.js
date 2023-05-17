const AWS = require('aws-sdk');
const dynamoDB = new AWS.DynamoDB.DocumentClient();


exports.handler = async (event) => {

  const userId = event.userId;

  const params = {
    TableName: 'table-des',
    Key: {
      'rowid': userId,
    },
  };


  try {
    const user = await dynamoDB.get(params).promise();
    if (!user) {
      return {
        statusCode: 404,
        body: `El usuario con ID ${userId} no fue encontrado`,
      };
    }
    return {
      statusCode: 200,
      body: JSON.stringify(user.Item),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: `Error al obtener el usuario con ID ${userId}: ${err}`,
    };
  }
};
