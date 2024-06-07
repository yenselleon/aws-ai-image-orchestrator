"""
Shows how to generate an image from a reference image with SDXL 1.0 (on demand).
"""
import base64
import io
import json
import logging
import boto3
from PIL import Image
from io import BytesIO
import os
from botocore.config import Config
from util import upload_img
from botocore.exceptions import ClientError
from util import get_parameters
REGION_NAME = os.environ['REGION_NAME']
IDENTIFYUSER = os.environ['IDENTIFY']
PROMPT = os.environ['PROMT']

public_bucket = os.environ['PUBLIC_BUCKET']
class ImageError(Exception):
    "Custom exception for errors returned by SDXL"
    def __init__(self, message):
        self.message = message

region_name = get_parameters(REGION_NAME)
identify = get_parameters(IDENTIFYUSER)
prompt = get_parameters(PROMPT)


logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

client_config = Config(
    region_name = region_name,
)



def generate_image(model_id, body):

    logger.info("Generating image with Amazon Titan Image Generator G1 model %s", model_id)

    bedrock = boto3.client(service_name='bedrock-runtime', config=client_config)
   
    accept = "application/json"
    content_type = "application/json"

    response = bedrock.invoke_model(
        body=body, modelId=model_id, accept=accept, contentType=content_type
    )
    response_body = json.loads(response.get("body").read())
    base64_images = response_body.get("images")
    print(response_body)

    images_bytes = []
    for image in base64_images:
        base64_image = image
        base64_bytes = base64_image.encode('ascii')
        image_bytes = base64.b64decode(base64_bytes)
        images_bytes.append(image_bytes)

    finish_reason = response_body.get("error")

    if finish_reason is not None:
        raise ImageError(f"Image generation error. Error is {finish_reason}")


    logger.info("Successfully generated image with Amazon Titan Image Generator G1 model %s", model_id)

    return images_bytes


def lambda_handler(event, context):
    # TODO implement
    
    """
    Entrypoint for Amazon Titan Image Generator G1 example.
    """

    #logging.basicConfig(level = logging.INFO, format = "%(levelname)s: %(message)s")

    model_id='amazon.titan-image-generator-v1'

    #"""Funko pop figure of soccer of the man in the photo, wearing a shorts and t-shirts, using soccer uniform. Holding a soccer ball. Is a man with 38 years-old."""
    #negative_prompt= """Sad expressions, neutral expressions, ugly, duplicate, morbid, mutilated, out of frame, extra, disfigured, bad art, deformed, poorly drawn, extra limbs, close up, b&w, weird colors, blurry, watermark, weapon, cane, disfigured, extra limbs, watermark, weapon, cane, extra fingers, mutated hands, poorly drawn hands, bad proportions, extra limbs, gross proportions, malformed limbs, missing arms, extra arms, extra legs, mutated hands, fused fingers, too many fingers"""
    negative_prompt= """Sad and neutral expressions"""
    # Read reference image from file and encode as base64 strings.

    print("event", event)
    
    bucket_des_images= event["bucket"]

    prefix = event["prefix"]


    team = event["team"]
    
    s3 = boto3.client("s3") 
    
    obj = s3.get_object(Bucket=bucket_des_images, Key=prefix )
    
    image = Image.open(BytesIO(obj['Body'].read()))
    
    image_resize = image.resize((960, 832))
    
    print("image", image_resize)
    
    image_resize.save(f'/tmp/{prefix.split("/")[-1]}')
    
    with open(f'/tmp/{prefix.split("/")[-1]}', "rb") as f:
        input_image = base64.b64encode(f.read()).decode('utf8')

    #RES EVENT PARAMS#
    res = event["res"][0]
    gender = res["Gender"]["Value"]
    age = event["age"]
    newprompt = prompt.replace('#gender#', gender).replace('#age#', str(age)).replace('#team#', team)
    print("newpromt", newprompt)
    
    #init_image = base64.b64encode(image_resize.read()).decode('utf8')
    
   # with open("/path/to/image", "rb") as image_file:
    #  init_image = base64.b64encode(image_file.read()).decode('utf8')

    # Create request body.
    body=json.dumps({
            "taskType": "IMAGE_VARIATION",
            "imageVariationParams": {
                "text": newprompt,
                "negativeText": "bad quality, low resolution, cartoon",
                "images": [input_image],
		"similarityStrength": 0.7 # Range: 0.2 to 1.0
            },
            "imageGenerationConfig": {
                "numberOfImages": 3,
                "height": 512,
                "width": 512,
                "cfgScale": 8.0
            }
        })

    try:
        image_bytes=generate_image(model_id = model_id,
                                 body = body)
        i = 1
        base_name = prefix.split("/")[-1].split(".png")[0]
        for image in image_bytes:
            upload_img(bucket_name=public_bucket, object_key=f"super_hero/{base_name}_super_hero_{str(i)}.png", file=image)
            i = i + 1
        #upload_img(bucket_name=public_bucket, object_key=f"super_hero/{prefix.split("/")[-1].split(".png")[0]}_super_hero.png", file=image_bytes)

        return {
        'statusCode': 200,
        'body': event
        }


    except ClientError as err:
        message=err.response["Error"]["Message"]
        logger.error("A client error occurred: %s", message)
        print("A client error occured: " +
              format(message))
              
        event['message'] = message
        
        return {
        'statusCode': 400,
        'body': event
        }
    except ImageError as err:
        logger.error(err.message)
        print(err.message)

        event['message'] = err.message
        
        return {
        'statusCode': 400,
        'body': event
        }

    

