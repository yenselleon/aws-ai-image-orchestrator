"""
Se importan modulos necesarios para el desarrollo y ejecución de la lambda

"""
import awswrangler as wr
import pandas as pd
import json
from os import environ
    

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

    glue_table_schema={'name': 'string', 'balance': 'double', 'metadata': 'json'}
    glue_table_partition_keys={'year': 'string', 'month': 'string', 'day': 'string'}

    df = pd.DataFrame(data=[event])
    
    validate_catalog(glue_table_schema, glue_table_partition_keys)
    
    wr.s3.to_parquet(
        df=df,
        path=f"s3://{environ.get('DESTINATION_BUCKET')}/{environ.get('DESTINATION_PREFIX')}/",
        partition_cols=['year', 'month', 'day'],
        dataset=True,
        database=environ.get('GLUE_DATABASE'),
        table=environ.get('GLUE_TABLE'),
        schema_evolution=True
    )

    return {
        'statusCode': 200,
        'body': json.dumps('Hello from Lambda!')
    }