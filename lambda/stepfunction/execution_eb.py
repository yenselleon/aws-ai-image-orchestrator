import boto3
import os
import time

def lambda_handler(event, context):
    sfn = boto3.client('stepfunctions')
    arnSfn = os.environ["ARN_STEP_FUNCTION"]
    #time.sleep(30)

    i = 5
    while i >= 1:
        # response_executions = sfn.list_executions(
        #     stateMachineArn=arnSfn,
        #     statusFilter='RUNNING'
        # )
        # executions = response_executions['executions']

        # print(executions)

        # if len(executions) == 0:

        sqs_client = boto3.client('sqs')
        queue_url = os.environ["QUEUE_URL"]

        response = sqs_client.receive_message(
            QueueUrl=queue_url,
            MaxNumberOfMessages=1,
            AttributeNames=['All'],
            MessageAttributeNames=['All'],
            WaitTimeSeconds=0,
        )

        print("evento", response)

        try:
            cuerpo_mensaje = response['Messages'][0]['Body']
            ejecutar_sqs = True
        except:
            ejecutar_sqs = False

        if ejecutar_sqs:

            print("cuerpo_mensaje",cuerpo_mensaje)

            try:

                response_sfn = sfn.start_execution(
                    stateMachineArn=arnSfn,
                    input=cuerpo_mensaje
                )

                print("execution", response_sfn)

                receipt_handle = response['Messages'][0]['ReceiptHandle']
                sqs_client.delete_message(
                    QueueUrl=queue_url,
                    ReceiptHandle=receipt_handle
                )

                print("executionArn", response_sfn["executionArn"])

                # return {
                #     'arn': response_sfn["executionArn"]
                # }

            except:
                message_error = 'Error iniciando el Step function'

                print(message_error)

                # return {
                #     'message': message_error
                # }

        else:

            message_error = 'No hay mensajes en la cola'
            print(message_error)

                # return {
                #     'message': message_error
                # }

        # else:

        #     message_error = 'Hay step functions ejecutando en ese momento'
        #     print(message_error)

            # return {
            #     'message': message_error
            # }

        time.sleep(30)