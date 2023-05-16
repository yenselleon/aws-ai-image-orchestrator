import boto3
import uuid
import json
import random

def validation_nulls(dictionary, keys_validation_list):
    """
    Función que recibe un diccionario y retorna True si alguno de sus valores es vacío o nulo.
    """
    for value in dictionary:
        if (dictionary[value] is None or not dictionary[value]) and value in keys_validation_list:
            return {
                "result": False,
                "message": f"Error. Campo \"{value}\" incompleto."
            }

    return {
        "result": True,
        "message": "Sin errores."
    }

def clean_dictionary(dictionary, keys_to_clean):
    """
    Función para limpiar el diccionario
    """

    temp = []
    for value in dictionary:
        if value not in keys_to_clean:
            temp.append(value)

    for delete in temp:
        del(dictionary[delete])
            
    return dictionary

def generate_uuid(email):
    """
    Función que genera uuid como llave única a partir del correo.
    """
    return str(uuid.uuid5(uuid.NAMESPACE_DNS, email))

def put_dynamo(tableName, body):
    """
    Función creada para subir o actualizar registros en Dynamo
    """
    dynamodb = boto3.resource('dynamodb')
    table = dynamodb.Table(tableName)

    return table.put_item(Item=body)

def get_row_dynamo (tableName, rowid):
    """
    Función que valida la existencia de un registro
    """
    dynamodb = boto3.client('dynamodb')

    response = dynamodb.query(
        TableName=tableName,
        KeyConditionExpression='rowid = :rowid',
        ExpressionAttributeValues={
            ':rowid': {'S': rowid}
        }
    )

    return response['Items']

def put_sqs(queueUrl, body):
    """
    Función creada para subir o actualizar registros en Dynamo
    """
    sqs = boto3.client('sqs', region_name='eu-west-1')
    return sqs.send_message(QueueUrl=queueUrl, MessageBody=json.dumps(body),MessageGroupId=body["rowid"])


def generate_token():
    numero = random.randint(0, 999999)  
    numero_formateado = str(numero).zfill(6)
    return numero_formateado

def send_mail(email, name, code):

    #arn:aws:iam::059778066315:role/rol-des
    sts_client = boto3.client('sts')
    
    # asumir el rol de la cuenta A
    assumed_role = sts_client.assume_role(
        RoleArn='arn:aws:iam::059778066315:role/rol-des',
        RoleSessionName='ses_session'
    )

    # crear una nueva sesión de boto3 con las credenciales de la cuenta A
    session = boto3.Session(
        aws_access_key_id=assumed_role['Credentials']['AccessKeyId'],
        aws_secret_access_key=assumed_role['Credentials']['SecretAccessKey'],
        aws_session_token=assumed_role['Credentials']['SessionToken']
    )
    
    # usar el cliente SES con la nueva sesión
    ses_client = session.client('ses', region_name='us-west-2')

    response = ses_client.send_email(
        Source='emailsender@initiumsoft.com',
        Destination={
            'ToAddresses': [
                email,
            ],
        },
        Message={
            'Subject': {
                'Data': 'Código de aplicación Cartoon',
            },
            'Body': {
                'Html': {
                    'Data': f'''
                    <html>
                        <body>
                            <h1>Hola {name}!</h1> 
                            <p>Este es tu codigo OTP</p>
                            <p>{code}</p>
                        </body>
                    </html>
                    ''',
                },
            }
        }
    )
    return response