import { Stack, Stage, StageProps } from "aws-cdk-lib";
import { Construct } from 'constructs';
import { BucketStack } from './bucket-stack';
import { ServerlessStack } from "./serverless-stack";
import { ApiGatewayStack } from "./apigateway-stack";

interface DesStageProps extends StageProps {
  branch: string
}

export class DesStage extends Stage {
  public readonly output: {[key: string]: Array<Stack>}

	constructor(scope: Construct, id: string, props: DesStageProps) {
		super(scope, id, props);

    const bucketImagesName = `des-images-initium`;
    const bucketDataName = `des-data-initium`;

    const { branch = "develop" } = props

    const commonTags = { stage: branch }

    const isDevBranch = branch.includes("develop")

    new BucketStack(this, `BucketStack`, { tags: { ...commonTags, stack: "BucketStack" }, bucketImagesName, bucketDataName});
     
    new ServerlessStack(this, 'ServerlessStack', 
      {
        bucketImagesName:bucketImagesName,
        bucketDataName:bucketDataName
      }
    );
    // new ServerlessStack(this, 'ServerlessStack', 
    //   {
    //     bucketImagesName:bucketImagesName,
    //     bucketDataName:bucketDataName
    //   }
    // )
    new ServerlessStack(this, 'ServerlessStackOjeda', 
    {
      bucketImagesName:bucketImagesName,
      bucketDataName:bucketDataName
    }
    , '-gdoc'
  )
    
    new ApiGatewayStack(this,'ApiGatewayStack', {bucketImagesName:bucketImagesName}, '-gojeda');

    new ServerlessStack(this, 'ServerlessStackDaquino', 
      {
        bucketImagesName:bucketImagesName,
        bucketDataName:bucketDataName
      },
      '-daquino'
    )

  }
}
