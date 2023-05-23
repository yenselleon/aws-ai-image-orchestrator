from util import put_dynamo, get_row_dynamo
import json
import os
table_dynamo = os.environ['TABLE_NAME']

def lambda_handler(event, context):

    print(event)
    
    event["status_process_id"] = event["change"]["process_id"]
    
    event["status_process_description"] = event["change"]["process_description"]
    
    del(event["change"])
    
    print(event)

    result_dynamo = put_dynamo(table_dynamo, event)

    print(result_dynamo)

    return event
