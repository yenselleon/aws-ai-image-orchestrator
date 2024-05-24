// const AWS = require('aws-sdk');
const { DynamoDBClient, ScanCommand  } = require ("@aws-sdk/client-dynamodb");
const { ApiGatewayManagementApiClient, PostToConnectionCommand } = require("@aws-sdk/client-apigatewaymanagementapi");
const { AthenaClient, StartQueryExecutionCommand, GetQueryExecutionCommand , GetQueryResultsCommand } = require("@aws-sdk/client-athena");

// const athena = new AWS.Athena({ region: 'eu-west-1' });


exports.handler = async () => {


  const queryString = 'SELECT * FROM "des"."des_analytics";';
  const endpoint = process.env.ENDPOINT;
  const tableName = process.env.TABLE_STATUS;
  const tableConnections = process.env.TABLE_CONNECTIONS;
  

  const scanStatus = await runScan(tableName);
  
  const queueRows = scanStatus.filter(object => object.status_process_id <= 4);
  
  const finishRows = scanStatus.filter(object => object.status_process_id === 5).sort( (a,b) => new Date(b.creation_date) - new Date(a.creation_date) ).slice(0, 15);
  
  const users = queueRows.concat(finishRows);

  const connections = await ScanConnections(tableConnections);


  const results = await executeAthenaQuery(queryString);

  const groupedResults = groupByType(results);

  const data = {
    'users': users,
    'analytics': groupedResults
  }
  
  //console.log(data);
  await broadcastMessage(JSON.stringify(data), endpoint, connections);

  return { statusCode: 200 };
};

async function runScan(tableName) {

  const client = new DynamoDBClient({});

  const params = {
    TableName: tableName,
    FilterExpression: '#photo_processed = :photo_processed_min',
    ExpressionAttributeNames: {
      '#photo_processed': 'photo_processed'
    },
    ExpressionAttributeValues: {
      ':photo_processed_min': 1,

    }
  };
  const command = new ScanCommand(params)
  const response = await client.send(command);
  const items = response.Items;

  return items
}

async function ScanConnections(tableConnections) {
  const client = new DynamoDBClient({});

  const params = {
    TableName: tableConnections
  };

  const command = new ScanCommand(params)
  const response = await client.send(command);
  const items = response.Items;

  return items
}

async function broadcastMessage(message, endpoint, connections) {

  const client = new ApiGatewayManagementApiClient({
    apiVersion: '2018-11-29',
    endpoint: endpoint
  });


  connections.map(async ({ connectionId }) => {
    const input = {
      ConnectionId: connectionId, 
      Data: message
    }
    const command = new PostToConnectionCommand(input);
    await client.send(command);
  })

}


// Función que agrupa los resultados por "type"
function groupByType(results) {
  const groupedData = {};

  for (const result of results) {
    const type = result.type;

    if (!groupedData[type]) {
      groupedData[type] = [];
    }

    const { type: resultType, ...data } = result;
    groupedData[type].push(data);
  }

  const jsonResult = [];
  for (const type in groupedData) {
    jsonResult.push({
      type: type,
      data: groupedData[type]
    });
  }

  return jsonResult;
}

function delay(number) {
  return new Promise(resolve => setTimeout(resolve, number));
}
 

// Función que ejecuta la consulta en Athena y devuelve los resultados en formato JSON
async function executeAthenaQuery(queryString) {
  const client = new AthenaClient({})

  const params = {
    QueryString: queryString,
    ResultConfiguration: {
      OutputLocation: 's3://athena-results-initium-des'
    }
  };

  try {
    
    const queryExecution = await StartQueryExecutionCommand(params);
    const response = await client.send(queryExecution);
    const queryExecutionId= response.QueryExecutionId
    let data ; 
    const waitForQuery = new GetQueryExecutionCommand(queryExecutionId)

    while (true) {
      const dataQuery = await client.send(waitForQuery)
      
      const queryStatus = dataQuery.QueryExecution.Status.State;
  
      if (queryStatus === 'SUCCEEDED') {
        data = dataQuery
        break;
      } else if (queryStatus === 'FAILED' || queryStatus === 'CANCELLED') {
        throw new Error(`La consulta ha fallado o ha sido cancelada. Estado: ${queryStatus}`);
      } 
      await delay(2000)
    }
    
        
    // const waitForQuery = () => athena.getQueryExecution({ QueryExecutionId: queryExecutionId }).promise()
    // .then((data) => {
    //   const queryStatus = data.QueryExecution.Status.State;
    //   if (queryStatus === 'SUCCEEDED') {
    //     return data;
    //   } else if (queryStatus === 'FAILED' || queryStatus === 'CANCELLED') {
    //     throw new Error(`La consulta ha fallado o ha sido cancelada. Estado: ${queryStatus}`);
    //   } else {
    //     return new Promise((resolve) => setTimeout(resolve, 2000)).then(waitForQuery);
    //   }
    // });

  // await waitForQuery();

  // const queryResult = await athena.getQueryResults(resultParams).promise();
    const resultParams = {
      QueryExecutionId: queryExecutionId
    };

    const queryResultCommand = new GetQueryResultsCommand(resultParams);
    const queryResult = await client.send(queryResultCommand);


    const columns = queryResult.ResultSet.ResultSetMetadata.ColumnInfo;
    const rows = queryResult.ResultSet.Rows;
    const result = [];
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const rowObject = {};
      for (let j = 0; j < columns.length; j++) {
        rowObject[columns[j].Name] = row.Data[j].VarCharValue;
      }
      result.push(rowObject);
    }

    return result;
  } catch (error) {
    throw new Error(`Error al ejecutar la consulta en Athena: ${error}`);
  }
}

