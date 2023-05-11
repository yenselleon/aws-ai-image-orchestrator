from util import validation_nulls, generate_uuid, clean_dictionary, put_dynamo, get_row_dynamo
import json
import os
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

    body = json.loads(event["body"])

    validation = validation_nulls(body, keys_validation_list)
    
    if validation["result"]:
        
        body = clean_dictionary(body, keys_required)

        uuid = generate_uuid(body["email"])
    
        row = get_row_dynamo(table_dynamo, uuid)

        print("Row ", row)
        
        if len(row) == 0:

            body["rowid"] = uuid
            body["photo_processed"] = 0

            result_insert = put_dynamo(table_dynamo, body)

            print("Resultado Insert", result_insert)

            return {
                "statusCode": 201,
                "body": json.dumps({
                    "status": True,
                    "message": json.dumps("El registro se creó correctamente."),
                    "rowid": uuid
                })
            }

        else:

            return {
                "statusCode": 502,
                "body": json.dumps({
                    "status": False,
                    "message": json.dumps("Error. Este correo ya se encuentra registrado.")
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
