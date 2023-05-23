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
          body: JSON.stringify({
            message: 'La imagen ha sido procesada correctamente',
            res: responseFaceDetection.FaceDetails,
          }),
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
