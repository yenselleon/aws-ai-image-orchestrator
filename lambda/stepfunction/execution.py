import boto3
import os

def lambda_handler(event, context):
    sfn = boto3.client('stepfunctions')
    arnSfn = os.environ["ARN_STEP_FUNCTION"]

    print("evento", event)
    
    message = event["Records"][0]
    print("message", message)
    
    body = message["body"]
    print("body", body)
    
    response = sfn.start_execution(
        stateMachineArn=arnSfn,
        input=body
    )

    print("execution", response)

    return {
        'arn': response["executionArn"]
    }