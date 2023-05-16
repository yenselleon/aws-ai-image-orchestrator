from util import validation_nulls, clean_dictionary, get_row_dynamo, put_dynamo
import json
import os
table_dynamo = os.environ['TABLE_NAME']
keys_validation_list = [
    "rowid",
    "token"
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

        body = json.loads(event["body"])

        validation = validation_nulls(body, keys_validation_list)
        
        if validation["result"]:
            
            body = clean_dictionary(body, keys_validation_list)

            uuid = body["rowid"]
            token = body["token"]
        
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
                        "statusCode": 200,
                        'headers': headers,
                        "body": json.dumps({
                            "status": False,
                            "message":json.dumps("Ya realizó el proceso.")
                        })
                    }

                if token != json_data["token"]:

                    return {
                        "statusCode": 400,
                        'headers': headers,
                        "body": json.dumps({
                            "status": False,
                            "message":json.dumps("El Token no coincide.")
                        })
                    }

                else:

                    json_data['token'] = '-'
                    result_dynamo = put_dynamo(table_dynamo, json_data)
                    print("Resultado Insert Dynamo", result_dynamo)

                    return {
                        "statusCode": 200,
                        'headers': headers,
                        "body": json.dumps({
                            "status": True,
                            "message":json.dumps("Token correcto.")
                        })
                    }

            else:

                return {
                    "statusCode": 400,
                    'headers': headers,
                    "body": json.dumps({
                        "status": False,
                        "message": json.dumps("Este usuario no se encuentra registrado.")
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
