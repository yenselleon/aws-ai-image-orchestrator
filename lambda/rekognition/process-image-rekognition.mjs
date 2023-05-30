import { RekognitionClient, DetectFacesCommand } from "@aws-sdk/client-rekognition"; 
const client = new RekognitionClient({ region: "eu-west-1" });

export const handler = async(event) => {

    
    try{
        
      console.log(event);

        const params_ = {
              Image: {
                S3Object: { 
                  Bucket: event["bucket"],
                  Name: event["prefix"]
                },
              },
              Attributes: [ 'ALL' ],
            };
            
        const command = new DetectFacesCommand(params_);
        const responseFaceDetection = await client.send(command);
        
        const response = {
          statusCode: 200,
          // body: JSON.stringify()
          body:{
            status: true,
            message: 'La imagen ha sido procesada correctamente',
            res: responseFaceDetection.FaceDetails,
            rowid: event.rowid,
            name: event.name,
            email: event.email,
            phone: event.phone,
            sector: event.sector,
            region: event.region,
            bucket: event.bucket,
            prefix: event.prefix,
            creation_date: event.creation_date,
            photo_processed: event.photo_processed,
            token: event.token,
            status_process_description: event.status_process_description,
            status_process_id: event.status_process_id
          },
        };
        console.log(responseFaceDetection.FaceDetails);
        return response;
        
    }catch(error){
        console.error(error);

        const response = {
          statusCode: 500,
          body: JSON.stringify({
            message: 'Ha ocurrido un error al procesar la imagen',
          }),
        };

        return response;
    } 
        
    
};
