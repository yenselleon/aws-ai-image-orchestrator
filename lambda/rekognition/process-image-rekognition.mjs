import { RekognitionClient, DetectFacesCommand } from "@aws-sdk/client-rekognition"; 
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm"; 
import { count } from "console";
const client = new RekognitionClient({ region: "eu-west-1" });
const ssmClient = new SSMClient({ region: "eu-west-1" });

export const handler = async(event) => {

    
    try{
        
      console.log(event);
        const team = event["team"]
        const age = event["team"]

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
            persons_number: responseFaceDetection.FaceDetails.length,
            rowid: event.rowid,
            name: event.name,
            email: event.email,
            team: event.team,
            phone: event.phone,
            sector: event.sector,
            community: event.community,
            company: event.company,
            bucket: event.bucket,
            prefix: event.prefix,
            creation_date: event.creation_date,
            photo_processed: event.photo_processed,
            token: event.token,
            status_process_description: event.status_process_description,
            status_process_id: event.status_process_id,
            superHeroName: event.superHeroName,
            prefix_original: event.prefix_original,
            prefix_superhero_1: event.prefix_superhero_1,
            prefix_superhero_2: event.prefix_superhero_2,
            gender: event.gender,
            emotion: event.emotion,
            AgeRange: event.AgeRange,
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
