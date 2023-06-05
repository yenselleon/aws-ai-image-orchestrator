import json
import requests
import os
from util import upload_img, create_presigned_url, send_email_super_hero, get_parameters
ROLE_SES = os.environ['ROLE_SES']
PUBLIC_BUCKET = os.environ['PUBLIC_BUCKET']


def lambda_handler(event, context):

    print(event)

    try:
        bucket = event["body"]["bucket"]
        prefix = event["body"]["prefix"]
        base_name = prefix.split("/")[-1].split(".png")[0]
        images = event["body"]["final"]["images"]
        public_bucket = get_parameters(PUBLIC_BUCKET)
        presigned_images = []
        i = 1
        for imagen in images:
            response = requests.get(imagen["original"])
            image_data = response.content
            upload_img(public_bucket, f"super_hero/{base_name}_super_hero_{str(i)}.png", image_data)
            presigned_url = f"https://des-images-public-initium.s3.amazonaws.com/super_hero/{base_name}_super_hero_{str(i)}.png" #create_presigned_url(bucket_name=bucket, object_name=f"super_hero/{base_name}_super_hero_{str(i)}.png")
            presigned_images.append(presigned_url)
            event["body"][f"prefix_superhero_{str(i)}"] = presigned_url
            i = i + 1

        role_ses = get_parameters(ROLE_SES)
        send_email_super_hero(email=event["body"]["email"], name=event["body"]["name"], super_hero=event["body"]["superHeroName"], urls=presigned_images, role_ses=role_ses)

        return event

    except:

        return {
            'statusCode': 400,
            'body': 'Error'
        }