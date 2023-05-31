import json
import requests
import os
from util import get_parameters, download_img
TOKEN = os.environ['TOKEN']
IDENTIFY = os.environ['IDENTIFY']

def lambda_handler(event, context):

    print("event", event)

    token = get_parameters(TOKEN)
    identify = get_parameters(IDENTIFY)
    accessId = event["body"]["credentials"]["accessId"]
    policy = event["body"]["credentials"]["policy"]
    signature = event["body"]["credentials"]["signature"]
    rowid = event["body"]["rowid"]
    creation_date = event["body"]["creation_date"]
    bucket = event["body"]["bucket"]
    prefix = event["body"]["prefix"]

    url = 'https://zmo-image.oss-accelerate.aliyuncs.com/'
    headers = {
        'Authorization': f'Bearer {token}',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Encoding': 'gzip, deflate, br',
        'Accept-Language': 'es-US,es-419;q=0.9,es;q=0.8,en;q=0.7',
        'App-Code': 'dalle',
        'Host': 'zmo-image.oss-accelerate.aliyuncs.com',
        'Identify': identify,
        'Language': 'en-US'
    }

    data = {
        'key': f'frontend-upload/dalle/{creation_date}/{rowid}',
        'policy': policy,
        'OSSAccessKeyId': accessId,
        'Signature': signature,
        'success_action_status': 200
    }

    download_img(bucket, prefix, prefix.split("/")[-1])

    archivos = os.listdir('/tmp')

    for archivo in archivos:
        print(archivo)

    files = {
        'file': open(f'/tmp/{prefix.split("/")[-1]}', 'rb')
    }

    response = requests.post(url, headers=headers, data=data, files=files)
    print(response.text)

    if response.status_code == 200:
        #event["send_image"] = json.loads(response.text)
        return event
        
    else: 

        return {
            'statusCode': 400,
            'body': 'Error'
        }