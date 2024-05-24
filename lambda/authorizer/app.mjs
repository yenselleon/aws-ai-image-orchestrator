import { SSMClient, GetParameterCommand } from '@aws-sdk/client-ssm';
var ssmClient = new SSMClient({region: 'eu-west-1'});


export const handler = async (event, context, callback) => {
    var authorizationHeader = event.headers?.authorization

    if (!authorizationHeader) {
      authorizationHeader = event.headers?.Authorization
    } 

    console.log(event)
    
    var usernameSSM = await getSSMparam(process.env.SSM_USERNAME)
    var passwordSSM = await getSSMparam(process.env.SSM_PASSWORD)
    
    console.log({usernameSSM},{passwordSSM})
    
    if (!authorizationHeader) return callback('Unauthorized')
  
    /*var encodedCreds = authorizationHeader.split(' ')[1]
    var plainCreds = (new Buffer(encodedCreds, 'base64')).toString().split(':')*/
    var username = "userprojectdes"
    var password = "jVkbWVZtCeqKYcWmPrNekbUTAVgShc"
  
    if (!(username === usernameSSM && password === passwordSSM)) return callback('Unauthorized')
  
    var authResponse = buildAllowAllPolicy(event, username)
  
    callback(null, authResponse)
  }
  
  function buildAllowAllPolicy (event, principalId) {

    var apiOptions = {}
    var tmp = event.methodArn.split(':')
    var apiGatewayArnTmp = tmp[5].split('/')
    var awsAccountId = tmp[4]
    var awsRegion = tmp[3]
    var restApiId = apiGatewayArnTmp[0]
    var stage = apiGatewayArnTmp[1]
    var apiArn = 'arn:aws:execute-api:' + awsRegion + ':' + awsAccountId + ':' +
      restApiId + '/' + stage + '/*/*'
    const policy = {
      principalId: principalId,
      policyDocument: {
        Version: '2012-10-17',
        Statement: [
          {
            Action: 'execute-api:Invoke',
            Effect: 'Allow',
            Resource: [apiArn]
          }
        ]
      }
    }
    return policy
    
  }

  async function getSSMparam(key){

    var options = {
      Name: key,
      WithDecryption: true
    };
    const parameterPromise =  new GetParameterCommand(options)
    const parameterPromiseResponse = await ssmClient.send(parameterPromise)
    return parameterPromiseResponse.Parameter.Value
  }  
  
  