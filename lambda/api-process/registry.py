from util import validation_nulls, generate_uuid, clean_dictionary, put_dynamo, get_row_dynamo, generate_token, send_mail
import json
import os
from datetime import datetime,timedelta
table_dynamo = os.environ['TABLE_NAME']
keys_validation_list = [
    "name",
    "lastname",
    "email",
    "company"
]
keys_required = [
    "name",
    "lastname",
    "email",
    "company",
    "sector",
    "phone"
]

def lambda_handler(event, context):

    headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'OPTIONS,POST',
        'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    }

    print(event)

    if event['httpMethod'] == 'OPTIONS':
        return {
            'statusCode': 200,
            'headers': headers,
            'body': ''
        }

    else: 
        # texto_bytes = base64.b64decode(event["body"])
        # texto = texto_bytes.decode('utf-8')
        # body = json.loads(texto)
        body = json.loads(event["body"])

        validation = validation_nulls(body, keys_validation_list)
        
        if validation["result"]:
            
            body = clean_dictionary(body, keys_required)

            uuid = generate_uuid(body["email"])
        
            row = get_row_dynamo(table_dynamo, uuid)

            print("Row ", row)
            
            if len(row) == 0:

                nowUTC  = datetime.utcnow()
                nowSpain = nowUTC+timedelta(hours=1)
                body["rowid"] = uuid
                body["photo_processed"] = 0
                body["token"] = generate_token()
                body["status_process_id"] = 0
                body["status_process_description"] = "No ha comenzado"
                body["creation_date"] = nowSpain.strftime('%Y%m%d')

                result_insert = put_dynamo(table_dynamo, body)

                print("Resultado Insert", result_insert)

                send_mail(body["email"], body["name"], body["token"])

                return {
                    "statusCode": 200,
                    'headers': headers,
                    "body": json.dumps({
                        "status": True,
                        "message": json.dumps("El registro se creó correctamente."),
                        "rowid": uuid
                    })
                }

            else:

                return {
                    "statusCode": 400,
                    'headers': headers,
                    "body": json.dumps({
                        "status": False,
                        "message": json.dumps("Error. Este correo ya se encuentra registrado.")
                    })
                }

        else: 

            return {
                "statusCode": 400,
                'headers': headers,
                "body": json.dumps({
                    "status": False,
                    "message": json.dumps(validation["message"])
                })
            }
