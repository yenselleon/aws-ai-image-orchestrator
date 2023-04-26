
const AWS = require('aws-sdk');
const S3 = new AWS.S3();
exports.handler =async (event) => {
   
    try {
        const fileContent = Buffer.from(event.body, 'base64');

        const params = {
          Bucket: process.env.bucketImagesName , // Pasar el nombre del bucket de imagenes 
          Key: `${Date.now()}.jpg`, // Genera un nombre de archivo único
          Body: fileContent,
        };
      
         await S3.putObject(params).promise();  // guardar imagen en bucket 

      
        const imageUrl = `https://${process.env.bucketImagesName}.s3.amazonaws.com/${params.Key}`;  // link para retornar imagen 
      
        const response = {
          statusCode: 200,
          body: JSON.stringify({
            message: 'La imagen ha sido cargada correctamente',
            imageUrl,
            description: params.Body
          }),
        };
        return response;
        
    } catch (error) {
        console.error(error);

        const response = {
          statusCode: 500,
          body: JSON.stringify({
            message: 'Ha ocurrido un error al cargar la imagen',
          }),
        };

        return response;
    }


 
}