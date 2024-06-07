import json
import os
from util import send_email_super_hero, get_parameters, upload_img
ROLE_SES = os.environ['ROLE_SES']
public_bucket = os.environ['PUBLIC_BUCKET']


def lambda_handler(event, context):

    print(event)

    # bucket = event["bucket"]
    prefix = event["prefix"]
    # base_name = prefix.split("/")[-1].split(".png")[0]
    # images = event["final"]["images"]
    # presigned_images = []
    # i = 1
    # for imagen in images:
    #     response = requests.get(imagen["original"])
    #     image_data = response.content
    #     upload_img(public_bucket, f"super_hero/{base_name}_super_hero_{str(i)}.png", image_data)
    #     presigned_url = f"https://des-images-public-initium.s3.amazonaws.com/super_hero/{base_name}_super_hero_{str(i)}.png" #create_presigned_url(bucket_name=bucket, object_name=f"super_hero/{base_name}_super_hero_{str(i)}.png")
    #     presigned_images.append(presigned_url)
    #     event[f"prefix_superhero_{str(i)}"] = presigned_url
    #     i = i + 1
    i = 1
    base_name = prefix.split("/")[-1].split(".png")[0]
    presigned_images = []
    while i <= 3:

        #upload_img(public_bucket, f"super_hero/{base_name}_super_hero_{str(i)}.png", imagen)
        presigned_url = f"https://des-images-public-initium.s3.amazonaws.com/super_hero/{base_name}_super_hero_{str(i)}.png" #create_presigned_url(bucket_name=bucket, object_name=f"super_hero/{base_name}_super_hero_{str(i)}.png")
        presigned_images.append(presigned_url)
        event[f"prefix_superhero_{str(i)}"] = presigned_url
        i = i + 1

    print("presigned_images", presigned_images)
    role_ses = get_parameters(ROLE_SES)
    send_email_super_hero(email=event["email"], name=event["name"], super_hero=event["superHeroName"], urls=presigned_images, role_ses=role_ses)

    return event

