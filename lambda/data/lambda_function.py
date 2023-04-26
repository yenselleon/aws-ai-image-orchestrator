"""
Se importan modulos necesarios para el desarrollo y ejecución de la lambda

"""
import awswrangler as wr
import json


def lambda_handler(event, context):
    """
    Función por la que inicia la ejecución de la lambda
    """

    return {
        'statusCode': 200,
        'body': json.dumps('Hello from Lambda!')
    }