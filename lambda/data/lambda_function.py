"""
Se importan modulos necesarios para el desarrollo y ejecución de la lambda

"""
import awswrangler as wr
import pandas as pd
import json
from os import environ
from botocore.exceptions import ClientError


#return newprompt.replace('#gender#', gender).replace('#age#', str(age)).replace('#team#', team)

def validate_catalog(glue_table_schema: dict, glue_table_partition_keys:dict):
    try:
        databases = wr.catalog.databases()
        if environ.get('GLUE_DATABASE') not in databases.values:
            wr.catalog.create_database(environ.get('GLUE_DATABASE'))
            print(f"""Database {environ.get('GLUE_DATABASE')} created""")
        else:
            print(f"""Database {environ.get('GLUE_DATABASE')} already exists""")

        exists_table_glue = wr.catalog.does_table_exist(database=environ.get('GLUE_DATABASE'), table= environ.get('GLUE_TABLE'))
        print(f'Exists_table_glue : {exists_table_glue}')

        if exists_table_glue is False:
            print(f"""Create table glue : {environ.get('GLUE_TABLE')}""")
            wr.catalog.create_parquet_table(
                database= environ.get('GLUE_DATABASE'),
                table= environ.get('GLUE_TABLE'),
                path= f"s3://{environ.get('DESTINATION_BUCKET')}/{environ.get('DESTINATION_PREFIX')}/",
                columns_types= glue_table_schema,
                partitions_types= glue_table_partition_keys,
                compression='gzip',
                description='Tabla de muestra para uso de Grafana',
            )
            exists_table_glue = wr.catalog.does_table_exist(database=environ.get('GLUE_DATABASE'), table= environ.get('GLUE_TABLE'))
            print(f"""Exists_table_glue : {exists_table_glue}""")
            repair_glue_table = wr.athena.repair_table(table= environ.get('GLUE_TABLE'), database= environ.get('GLUE_DATABASE'))
            print(f"""repair_glue_table : {repair_glue_table}""")
    except:
        print('Error in validate or create glue table')

def lambda_handler(event, context):
    """
    Función por la que inicia la ejecución de la lambda
    """
    
    emotions = {
        "HAPPY":"FELIZ",
        "SAD":"TRISTE",
        "ANGRY":"MOLESTO",
        "CONFUSED":"CONFUNDIDO",
        "DISGUSTED":"DISGUSTADO",
        "SURPRISED":"SORPRENDIDO",
        "CALM":"CALMADO",
        "UNKNOWN":"DESCONOCIDO",
        "FEAR":"MIEDO"
    }

    teams = {
        "Alemania": "Germany",
        "Austria": "Austria",
        "Bélgica": "Belgium",
        "Croacia": "Croatia",
        "Chequia": "Czechia",
        "Dinamarca": "Denmark",
        "Inglaterra": "England",
        "Francia": "France",
        "Hungría": "Hungary",
        "Italia": "Italy",
        "Países Bajos": "Netherlands", 
        "Portugal": "Portugal",
        "Rumanía": "Romania",
        "Escocia": "Scotland",
        "Serbia": "Serbia",
        "Eslovaquia": "Slovakia",
        "Eslovenia": "Slovenia",
        "España": "Spain",
        "Suiza": "Swiss",
        "Turquía": "Türkiye",
        "Albania": "Albania",
        "Grecia": "Greece",
        "Macedonia del Norte": "North Macedonia",
        "Malta": "malt",
    }
    
    genders ={
        "Male": "Hombre",
        "Female": "Mujer"
    }
    
    if event["status"]:
        
        if len(event["res"]) >= 1:
            
            for res in event["res"]:

                row = {}
                age = int(( int(res["AgeRange"]["High"]) + int(res["AgeRange"]["Low"]) ) / 2)
                emotion = max(res["Emotions"], key=lambda x:x['Confidence'])
                try:
                    emotion = emotions[emotion["Type"]]
                except:
                    emotion = 'DESCONOCIDO'
                gender = genders[res["Gender"]["Value"]]

                event["gender"] = gender
                event["emotion"] = emotion
                event["AgeRange"] = str(res["AgeRange"]["Low"])+" - "+str(res["AgeRange"]["High"])
                event["age"] = age
                event["team"] = teams[event["team"]]

                row["age"] = age
                row["emotion"] = emotion
                row["gender"] = gender
                row["rowid"] = event["rowid"]
                row["name"] = event["name"]
                row["email"] = event["email"]
                row["phone"] = event["phone"]
                row["sector"] = event["sector"]
                row["community"] = event["community"]
                row["creation_date"] = event["creation_date"].split(" ")[0]
                row["data"] = res

                glue_table_schema={
                    "age": "int",
                    "emotion": "string", 
                    "gender": "string",
                    "name": "string",
                    "email": "string",
                    "phone": "string",
                    "sector": "string",
                    "community": "string",
                    "bucket": "string",
                    "prefix": "string",
                    "data": "json"
                }
                glue_table_partition_keys={"creation_date": "string", "rowid": "string"}

                df = pd.DataFrame(data=[row])
                
                validate_catalog(glue_table_schema, glue_table_partition_keys)
                
                
                wr.s3.to_parquet(
                    df=df,
                    path=f"s3://{environ.get('DESTINATION_BUCKET')}/{environ.get('DESTINATION_PREFIX')}/",
                    partition_cols=['creation_date', 'rowid'],
                    dataset=True,
                    database=environ.get('GLUE_DATABASE'),
                    table=environ.get('GLUE_TABLE'),
                    mode='overwrite_partitions',
                    schema_evolution=True
                )

    return {
        'statusCode': 200,
        'body': event
    }