import boto3
import json
import os

def lambda_handler(event, context):

    print(event)

    # Conexión con DynamoDB
    # dynamodb = boto3.resource('dynamodb')
    # table = dynamodb.Table(os.environ['TABLE_NAME'])

    # Conexión con SQS
    # sqs = boto3.client('sqs', region_name='eu-west-1')
    # queue_url = os.environ['QUEUE_ARN']

    # Recorre cada registro del evento
    # for record in event['Records']:
    #     # Obtiene el cuerpo del mensaje y lo convierte en un diccionario
    #     body = json.loads(record['body'])

    #     # Inserta el registro en DynamoDB
    #     response = table.put_item(Item=body)

    #     # Envía el registro a la cola de SQS
    #     message = {
    #         'id': body['id'],
    #         'timestamp': body['timestamp']
    #     }
    #     response = sqs.send_message(QueueUrl=queue_url, MessageBody=json.dumps(message))
