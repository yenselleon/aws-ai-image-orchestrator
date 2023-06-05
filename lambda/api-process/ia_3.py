import json
import requests
import os
from util import get_parameters
TOKEN = os.environ['TOKEN']
IDENTIFY = os.environ['IDENTIFY']

genders ={
    "Male": "man",
    "Female": "woman"
}

superheros = {
    "Male": "capitan america",
    "Female": "captain marvel"
}

def lambda_handler(event, context):

    print("event", event)

    token = get_parameters(TOKEN)
    identify = get_parameters(IDENTIFY)
    rowid = event["body"]["rowid"]
    creation_date = event["body"]["creation_date"]
    res = event["body"]["res"][0]
    maxAge = res["AgeRange"]["High"]
    minAge = res["AgeRange"]["Low"]
    #gender = genders[res["Gender"]["Value"]]
    #superhero = superheros[res["Gender"]["Value"]]
    gender = res["Gender"]["Value"]

    url = 'https://web-backend-prod.zmo.ai/api/v1.0/microTask/image/controlNet'
    headers = {
        'Authority': 'web-backend-prod.zmo.ai',
        'Path': '/api/v1.0/microTask/image/controlNet',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Encoding': 'gzip, deflate, br',
        'Accept-Language': 'es-US,es-419;q=0.9,es;q=0.8,en;q=0.7',
        'App-Code': 'dalle',
        'Authorization': f'Bearer {token}',
        'Identify': identify,
        'Content-Type': 'application/json'
    }

    print(headers)

    data = {
        "categoryId": "fa55c58f75084b4ca292d74300d2322a",
        "imageWeight": 71,
        "numOfImages": 2,
        "originalImage": f"https://zmo-image.oss-accelerate.aliyuncs.com/frontend-upload/dalle/{creation_date}/{rowid}",
        "resolution": "640x640",
        "subject": f"superhero {gender} comic style artwork, highly detailed, comic book cover using uploaded image, keep facial details. ",
        "type": "canny"
    }
    # f"superhero comic style artwork, highly detailed, comic book cover using uploaded image. Captain America style, the gender is {gender}, presever skin color, eye color and facial charasterict"

    print(data)

    response = requests.post(url, headers=headers, json=data)
    print(response.text)

    if response.status_code == 200:
        event["body"]["batch"] = json.loads(response.text)
        return event

    else: 

        return {
            'statusCode': 400,
            'body': 'Error'
        }
