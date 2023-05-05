import boto3
import os

def lambda_handler(event, context):
    sfn = boto3.client('stepfunctions')
    arnSfn = os.environ["ARN_STEP_FUNCTION"]
       
    inputParams = """
            {
                "Acciones": [
                    {
                        "action":"hello"
                    },
                    {
                        "action":"goodbye"
                    }
                ]
            }

        """
    
    response = sfn.start_execution(
        stateMachineArn=arnSfn,
        input=inputParams
    )

    return {
        'status': 'ok'
    }