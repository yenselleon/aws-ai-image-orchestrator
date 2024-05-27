const AWS = require('aws-sdk');

const dynamodb = new AWS.DynamoDB.DocumentClient();

const athena = new AWS.Athena({ region: 'eu-west-1' });


exports.handler = async () => {


  const queryString = `WITH tabla AS (
    SELECT SUM(1) as total FROM "des"."data_des"
),
sector AS (
    select sector, count(1) as cantidad FROM "des"."data_des" GROUP BY sector
),
age AS (
    select age, count(1) as cantidad FROM "des"."data_des" GROUP BY age
),
emotion AS (
    select emotion, count(1) as cantidad FROM "des"."data_des" GROUP BY emotion
),
gender AS (
    select gender, count(1) as cantidad FROM "des"."data_des" GROUP BY gender
),
community AS (
    select community, count(1) as cantidad FROM "des"."data_des" GROUP BY community
),
result_sector AS (
SELECT
    'sector' AS "type",
    CAST(sector AS VARCHAR(50)) AS "label",
    CAST(ROUND(((CAST(cantidad AS double) * CAST(100 AS double)) / CAST(total AS double)), 2) AS double) as percentage
FROM sector, tabla
),
result_age AS (
SELECT 
    'age' AS "type",
    CAST(age AS VARCHAR(50)) AS "label",
    CAST(ROUND(((CAST(cantidad AS double) * CAST(100 AS double)) / CAST(total AS double)), 2) AS double) as percentage
FROM age, tabla
),
result_emotion AS (
SELECT 
    'emotion' AS "type",
    CAST(emotion AS VARCHAR(50)) AS "label",
    CAST(ROUND(((CAST(cantidad AS double) * CAST(100 AS double)) / CAST(total AS double)), 2) AS double) as percentage
FROM emotion, tabla
),
result_gender AS (
SELECT 
    'gender' AS "type",
    CAST(gender AS VARCHAR(50)) AS "label",
    CAST(ROUND(((CAST(cantidad AS double) * CAST(100 AS double)) / CAST(total AS double)), 2) AS double) as percentage
FROM gender, tabla
),
result_community AS (
SELECT 
    'community' AS "type",
    CAST(community AS VARCHAR(50)) AS "label",
    CAST(ROUND(((CAST(cantidad AS double) * CAST(100 AS double)) / CAST(total AS double)), 2) AS double) as percentage
FROM community, tabla
)
SELECT * FROM result_sector
UNION ALL
SELECT * FROM result_age
UNION ALL
SELECT * FROM result_emotion
UNION ALL
SELECT * FROM result_gender
UNION ALL
SELECT * FROM result_community
UNION ALL 
SELECT 
    'total' "type"
    , CAST('Personas' AS VARCHAR(50)) "label"
    , CAST(SUM(total) AS double) percentage
FROM tabla`;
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

  const apigwManagementApi = new AWS.ApiGatewayManagementApi({
    apiVersion: '2018-11-29',
    endpoint: endpoint
  });


  const promises = connections.map(async ({ connectionId }) => {
    return apigwManagementApi.postToConnection({ ConnectionId: connectionId, Data: message }).promise();
  })

  await Promise.all(promises);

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

// Función que ejecuta la consulta en Athena y devuelve los resultados en formato JSON
async function executeAthenaQuery(queryString) {
  const params = {
    QueryString: queryString,
    ResultConfiguration: {
      OutputLocation: 's3://athena-results-initium-des'
    }
  };

  try {
    const queryExecution = await athena.startQueryExecution(params).promise();
    const queryExecutionId = queryExecution.QueryExecutionId;
        
    const waitForQuery = () => athena.getQueryExecution({ QueryExecutionId: queryExecutionId }).promise()
    .then((data) => {
      const queryStatus = data.QueryExecution.Status.State;
      if (queryStatus === 'SUCCEEDED') {
        return data;
      } else if (queryStatus === 'FAILED' || queryStatus === 'CANCELLED') {
        throw new Error(`La consulta ha fallado o ha sido cancelada. Estado: ${queryStatus}`);
      } else {
        return new Promise((resolve) => setTimeout(resolve, 2000)).then(waitForQuery);
      }
    });

  await waitForQuery();

    const resultParams = {
      QueryExecutionId: queryExecutionId
    };
    const queryResult = await athena.getQueryResults(resultParams).promise();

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

