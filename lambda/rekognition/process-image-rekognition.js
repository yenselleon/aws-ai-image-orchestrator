import { RekognitionClient, DetectFacesCommand } from "@aws-sdk/client-rekognition"; 
const client = new RekognitionClient({ region: "eu-west-1" });

export const handler = async(event) => {

    
    try{
        
        const params_ = {
              Image: {
                S3Object: { 
                  Bucket: "des-images-initium",
                  Name: "photos/1682742308712.jpg",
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
