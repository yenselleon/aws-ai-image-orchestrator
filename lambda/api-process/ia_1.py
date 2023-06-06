import requests
import json


def lambda_handler(event, context):
    url = "https://web-backend-prod.zmo.ai/api/v1.0/openApi/ali/getUploadSignature"

    payload = ""
    response = requests.request("GET", url, data=payload)

    print(response.text)

    event["credentials"] = json.loads(response.text)

    if response.status_code == 200:

        try:

            return {
                'statusCode': 200,
                'body': event["body"]
            }

        except: 
            
            return {
                'statusCode': 200,
                'body': event
            }

    else: 

        event["statusCode"] = 400
        return event