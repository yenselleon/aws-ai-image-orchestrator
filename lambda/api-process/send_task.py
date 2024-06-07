from util import validation_nulls, put_sqs, clean_dictionary, put_dynamo, get_row_dynamo, create_presigned_url,generate_uuid
import json
import base64
import os
from datetime import datetime,timedelta
table_dynamo = os.environ['TABLE_NAME']
sqs_url = os.environ['QUEUE_URL']
keys_validation_list = [
    "email",
    "bucket",
    "prefix",
    "superHeroName",
    "team"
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
            
            body = clean_dictionary(body, keys_validation_list)

            uuid = generate_uuid(body["email"])
        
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

                if json_data["photo_processed"] == 1:

                    return {
                        "statusCode": 400,
                        'headers': headers,
                        "body": json.dumps({
                            "status": False,
                            "message":json.dumps("Ya ha participado anteriormente.")
                        })
                    }

                # else:

                #     nowUTC  = datetime.utcnow()
                #     nowSpain = nowUTC+timedelta(hours=1)
                #     body["rowid"] = uuid
                #     body["photo_processed"] = 1
                #     body["name"] = json_data["name"]
                #     body["email"] = json_data["email"]
                #     body["phone"] = json_data["phone"]
                #     body["sector"] = json_data["sector"]
                #     body["community"] = json_data["community"]
                #     body["company"] = json_data["company"]
                #     body["token"] = json_data["token"]
                #     body["status_process_id"] = int(json_data["status_process_id"])
                #     body["status_process_description"] = json_data["status_process_description"]
                #     body["creation_date"] = nowSpain.strftime('%Y-%m-%d %H:%M:%S.%f')
                #     body["bucket"] = 'des-images-initium'
                #     body["prefix_original"] = create_presigned_url(bucket_name='des-images-initium', object_name=body["prefix"])
                #     body["prefix_superhero_1"] = ""
                #     body["prefix_superhero_2"] = ""
                #     body["gender"] = ""
                #     body["emotion"] = ""
                #     body["AgeRange"] = ""

                #     print(body)
                    
                #     result_dynamo = put_dynamo(table_dynamo, body)
                #     result_sqs = put_sqs(sqs_url, body)

                #     print("Resultado Insert Dynamo", result_dynamo)
                #     print("Resultado Insert SQS", result_sqs)

                #     return {
                #         "statusCode": 200,
                #         'headers': headers,
                #         "body": json.dumps({
                #             "status": True,
                #             "message":json.dumps("Se ha enviado la foto correctamente.")
                #         })
                #     }

            else:


                nowUTC  = datetime.utcnow()
                nowSpain = nowUTC+timedelta(hours=1)
                body["rowid"] = uuid
                body["photo_processed"] = 1
                body["name"] = ""
                body["phone"] = ""
                body["sector"] = ""
                body["community"] = ""
                body["company"] = ""
                body["token"] = ""
                body["status_process_id"] = 0
                body["status_process_description"] = "No ha comenzado"
                body["creation_date"] = nowSpain.strftime('%Y-%m-%d %H:%M:%S.%f')
                body["bucket"] = 'des-images-initium'
                body["prefix_original"] = create_presigned_url(bucket_name='des-images-initium', object_name=body["prefix"])
                body["prefix_superhero_1"] = ""
                body["prefix_superhero_2"] = ""
                body["gender"] = ""
                body["emotion"] = ""
                body["AgeRange"] = ""

                result_dynamo = put_dynamo(table_dynamo, body)
                result_sqs = put_sqs(sqs_url, body)

                print("Resultado Insert Dynamo", result_dynamo)
                print("Resultado Insert SQS", result_sqs)

                return {
                    "statusCode": 200,
                    'headers': headers,
                    "body": json.dumps({
                        "status": False,
                        "message": json.dumps("Se ha enviado la foto correctamente.")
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
