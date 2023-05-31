import json
import requests
import os
from util import get_parameters
TOKEN = os.environ['TOKEN']
IDENTIFY = os.environ['IDENTIFY']

def lambda_handler(event, context):

    print("event", event)

    token = get_parameters(TOKEN)
    identify = get_parameters(IDENTIFY)
    url = 'https://web-backend-prod.zmo.ai/api/v1.0/microTask/makeUp/get'
    params = {
        'batchTaskId': event["body"]["batch"]["batchTaskId"]
    }

    print(params)

    headers = {
        'Accept': 'application/json, text/plain, */*',
        'Accept-Encoding': 'gzip, deflate, br',
        'Accept-Language': 'es-US,es-419;q=0.9,es;q=0.8,en;q=0.7',
        'App-Code': 'dalle',
        'Authority': 'web-backend-prod.zmo.ai',
        'Authorization': f'Bearer {token}',
        'Identify': identify
    }

    response = requests.get(url, params=params, headers=headers)
    print(response.text)

    if response.status_code == 200:
        response = json.loads(response.text)
        print(response)
        event["body"]["final"] = response
        if response["query"]:
            event["continue"] = 1
        else:
            event["continue"] = 0
        
        return event
        
    else: 

        return {
            'statusCode': 400,
            'body': 'Error'
        }
