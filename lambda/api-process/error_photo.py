import json
import os
from util import generate_token, send_email_no_people, get_parameters, put_dynamo
table_dynamo = os.environ['TABLE_NAME']
ROLE_SES = os.environ['ROLE_SES']


def lambda_handler(event, context):

    print(event)

    try:

        body = {}

        token = generate_token()

        body["rowid"] = event["rowid"]
        body["name"] = event["name"]
        body["email"] = event["email"]
        body["phone"] = event["phone"]
        body["sector"] = event["sector"]
        body["community"] = event["community"]
        body["company"] = event["company"]

        body["bucket"] = event["bucket"]
        body["prefix"] = event["prefix"]

        body["creation_date"] = event["creation_date"]
        body["photo_processed"] = 0

        body["token"] = token

        body["status_process_description"] = event["status_process_description"]
        body["status_process_id"] = int(event["status_process_id"])
        body["superHeroName"] = event["superHeroName"]
        body["prefix_superhero_1"] = event["prefix_superhero_1"]
        body["prefix_superhero_2"] = event["prefix_superhero_2"]
        try:
            body["gender"] = event["gender"]
            body["emotion"] = event["emotion"]
            body["AgeRange"] = event["AgeRange"]
        except:
            body["gender"] = ""
            body["emotion"] = ""
            body["AgeRange"] = ""

        result_dynamo = put_dynamo(table_dynamo, body)

        role_ses = get_parameters(ROLE_SES)
        send_email_no_people(email=event["email"], name=event["name"], rowid=event["rowid"], code=token, role_ses=role_ses)

        return event

    except:

        return {
            'statusCode': 400,
            'body': 'Error'
        }