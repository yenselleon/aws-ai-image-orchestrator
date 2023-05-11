from util import validation_nulls, put_sqs, clean_dictionary, put_dynamo, get_row_dynamo
import json
import os
table_dynamo = os.environ['TABLE_NAME']
sqs_url = os.environ['QUEUE_URL']
keys_validation_list = [
    "rowid",
    "bucket",
    "prefix"
]

def lambda_handler(event, context):

    body = json.loads(event["body"])

    validation = validation_nulls(body, keys_validation_list)
    
    if validation["result"]:
        
        body = clean_dictionary(body, keys_validation_list)

        uuid = body["rowid"]
    
        row = get_row_dynamo(table_dynamo, uuid)

        print("Row ", row)
        
        if len(row) > 0:

            json_data = []
            for item in row:
                json_item = {}
                for key, value in item.items():
                    json_item[key] = list(value.values())[0]
                json_data.append(json_item)

            json_data = json_data[0]

            body["rowid"] = uuid
            body["photo_processed"] = 1
            body["name"] = json_data["name"]
            body["lastname"] = json_data["lastname"]
            body["email"] = json_data["email"]
            body["company"] = json_data["company"]
            body["sector"] = json_data["sector"]
            body["phone"] = json_data["phone"]

            print(body)
            
            result_dynamo = put_dynamo(table_dynamo, body)
            result_sqs = put_sqs(sqs_url, body)

            print("Resultado Insert Dynamo", result_dynamo)
            print("Resultado Insert SQS", result_sqs)

            return {
                "statusCode": 202,
                "body": json.dumps({
                    "status": True,
                    "message":json.dumps("Se ha enviado la foto correctamente.")
                })
            }

        else:

            return {
                "statusCode": 502,
                "body": json.dumps({
                    "status": False,
                    "message": json.dumps("Este correo no se encuentra registrado.")
                })
            }

    else: 

        return {
            "statusCode": 502,
            "body": json.dumps({
                "status": False,
                "message": json.dumps(validation["message"])
            })
        }
