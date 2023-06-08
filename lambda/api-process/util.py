import boto3
import botocore
from botocore.exceptions import ClientError
import uuid
import json
import random
REGION_NAME = 'eu-west-1'

def validation_nulls(dictionary, keys_validation_list):
    """
    Función que recibe un diccionario y retorna True si alguno de sus valores es vacío o nulo.
    """
    arr = []
    for value in dictionary:
        arr.append(value)
        if (dictionary[value] is None or not dictionary[value]) and value in keys_validation_list:
            return {
                "result": False,
                "message": f"Error. Campo {value} incompleto."
            }
    for value in keys_validation_list:
        if value not in arr:
            return {
                "result": False,
                "message": f"Error. Falta el campo {value}."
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

def send_email(email, name, code, role_ses):

    BODY_HTML = """
            <html>
                <link href="https://fonts.googleapis.com/css?family=Roboto" rel="stylesheet">
                <body style="background:black;  font-family: 'Roboto', sans-serif; padding :20px">
                    <table style="background:black;  font-family: 'Roboto', sans-serif; padding: 20px; width: 100%;">
                        <tr>
                            <td style="  width: 100% ; ">
                                <table style=" background: #FFFFFF; border-radius: 12px; padding: 24px ; text-align:center; margin: auto; ">
                                    <tr>
                                        <td><img src="https://des-images-public-initium.s3.eu-west-1.amazonaws.com/initium-logo.png" alt="imagen corporativa" /></td>
                                    </tr>
                                    <tr>
                                         <td style=" color: #727272; margin-bottom:5px; font-size:24px; font-weight: 700;">Código de verificación</td>
                                    </tr>
                                    <tr>
                                        <td style=" line-height: 29px ; color: black; font-size: 18px; "><span>para validar tu correo necesitamos que ingreses el siguiente código en la app y así podemos seguir con la transformación.</span></td>
                                    </tr>
                                    <tr>
                                        <td style="  margin-top: 15px;    " align="center">
                                            <p style="color: #FFC727; font-weight: 700; font-size: 44px; line-height: 29px; letter-spacing: .8rem; width:fit-content ; border: 1px solid #72716F;  padding: 15px; border-radius: 9px; ">{code}</p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
            </html>
    """

    #arn:aws:iam::059778066315:role/rol-des
    sts_client = boto3.client('sts')
    
    # asumir el rol de la cuenta A
    assumed_role = sts_client.assume_role(
        RoleArn=role_ses,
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
                    'Data': BODY_HTML.format(code=code),
                },
            }
        }
    )
    return response


def send_email_super_hero(email, name, super_hero, urls, role_ses):

    #arn:aws:iam::059778066315:role/rol-des
    sts_client = boto3.client('sts')
    
    # asumir el rol de la cuenta A
    assumed_role = sts_client.assume_role(
        RoleArn=role_ses,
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

    img_url = ''
    for url in urls:
        img_url += f''' <tr>
                        <td>
                            <img
                            src="{url}"
                            alt="{super_hero}"
                            width="640px"
                            height="640px"
                            />
                        </td>
                        </tr>'''

    response = ses_client.send_email(
        Source='emailsender@initiumsoft.com',
        Destination={
            'ToAddresses': [
                email,
            ],
            'BccAddresses': [
                'daquino@initiumsoft.com',  # Agrega aquí las direcciones de correo electrónico de los destinatarios ocultos
            ],
        },
        Message={
            'Subject': {
                'Data': f'Le presentamos a {super_hero}',
            },
            'Body': {
                'Html': {
                    'Data': f'''
                        <html>
                            <link
                                href="https://fonts.googleapis.com/css?family=Roboto"
                                rel="stylesheet"
                            />
                            <body style="font-family: 'Roboto', sans-serif; padding :20px">
                                <table
                                style=" font-family: 'Roboto', sans-serif; padding: 20px; width: 100%;"
                                >
                                <tr>
                                    <td style="  width: 100% ; ">
                                    <table
                                        style=" background: #FFFFFF; border-radius: 12px; padding: 24px ; text-align:center; margin: auto; border: 1px solid #F8C301 "
                                    >
                                        <tr>
                                        <td>
                                            <img
                                            src="https://des-images-public-initium.s3.eu-west-1.amazonaws.com/initium-logo.png"
                                            alt="imagen corporativa"
                                            />
                                        </td>
                                        </tr>
                                        <tr>
                                        <td
                                            style=" color: #727272; margin-bottom:5px; font-size:24px; font-weight: 700;"
                                        >
                                            ¡Hola {name}!
                                        </td>
                                        </tr>
                                        <tr>
                                        <td style=" line-height: 29px ; color: black; font-size: 18px; ">
                                            <span
                                            >Acá te dejamos la foto de tu transformación a Super
                                            Héroe</span
                                            >
                                        </td>
                                        </tr>
                                        {img_url}
                                    </table>
                                    </td>
                                </tr>
                                </table>
                            </body>
                        </html>
                    ''',
                },
            }
        }
    )
    return response


def send_email_no_people(email, name, rowid, code, role_ses):

    sts_client = boto3.client('sts')
    
    # asumir el rol de la cuenta A
    assumed_role = sts_client.assume_role(
        RoleArn=role_ses,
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
                'Data': f'Código de aplicación Cartoon',
            },
            'Body': {
                'Html': {
                    'Data': f'''
                    <html>
                        <body>
                            <h1>Hola {name}!</h1> 
                            <p>No hemos detectado ninguna persona en la foto que has enviado, por lo tanto te enviamos nuevamente el código OTP: {code}</p>
                            <p>Para continuar el proceso haga click <a href="https://master.dvps0wni6y3g1.amplifyapp.com/otp_validation?rowid={rowid}">aquí</a></p>
                        </body>
                    </html>
                    ''',
                },
            }
        }
    )
    return response


def get_parameters(key):
    ''' 
    Return parameters stored in AWS SSM.
    '''
    try:

        ssm = boto3.client('ssm', region_name=REGION_NAME)

        response = ssm.get_parameters(
            Names=[
                key,
            ],
            WithDecryption=True
        )
        return response['Parameters'][0]['Value']

    except ClientError as error:
        raise error

def download_img(bucket_name, file_name, destination):

    s3_client = boto3.client('s3')

    try:
        s3_client.download_file(bucket_name, file_name, f'/tmp/{destination}')
    except botocore.exceptions.ClientError as e:
        if e.response['Error']['Code'] == "404":
            print('El archivo no existe en el bucket especificado.')
        else:
            print('Ocurrió un error al descargar el archivo:', e)

def upload_img(bucket_name, object_key, file):

    s3_client = boto3.client('s3')

    try:
        s3_client.put_object(Body=file, Bucket=bucket_name, Key=object_key)
    except botocore.exceptions.ClientError as e:
        if e.response['Error']['Code'] == "404":
            print('El archivo no existe en el bucket especificado.')
        else:
            print('Ocurrió un error al descargar el archivo:', e)
        
def create_presigned_url(bucket_name, object_name, expiration=600000):
    """Generate a presigned URL to share an S3 object

    :param bucket_name: string
    :param object_name: string
    :param expiration: Time in seconds for the presigned URL to remain valid
    :return: Presigned URL as string. If error, returns None.
    """

    # Generate a presigned URL for the S3 object
    s3_client = boto3.client('s3')
    try:
        response = s3_client.generate_presigned_url('get_object',
                                                    Params={'Bucket': bucket_name,
                                                            'Key': object_name},
                                                    ExpiresIn=expiration)
    except ClientError as e:
        print(e)
        return None

    # The response contains the presigned URL
    return response