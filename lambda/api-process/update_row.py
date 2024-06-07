from util import put_dynamo, get_row_dynamo
import json
import os
table_dynamo = os.environ['TABLE_NAME']

def lambda_handler(event, context):

    print(event)
    
    body = {}

    body["rowid"] = event["rowid"]
    body["name"] = event["name"]
    body["email"] = event["email"]
    body["phone"] = event["phone"]
    body["sector"] = event["sector"]
    body["community"] = event["community"]
    body["company"] = event["company"]
    body["team"] = event["team"]

    body["bucket"] = event["bucket"]
    body["prefix"] = event["prefix"]

    body["creation_date"] = event["creation_date"]
    body["photo_processed"] = event["photo_processed"]

    body["token"] = event["token"]

    body["status_process_description"] = event["change"]["process_description"]
    body["status_process_id"] = int(event["change"]["process_id"])
    body["superHeroName"] = event["superHeroName"]
    body["prefix_original"] = event["prefix_original"]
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
    
    del(event["change"])
    
    print(event)

    result_dynamo = put_dynamo(table_dynamo, body)

    print(result_dynamo)

    return event
