import { Stack, Stage, StageProps } from "aws-cdk-lib";
import { Construct } from 'constructs';
import { BucketStack } from './bucket-stack';
import { DesProcessStack } from "./des-process-stack";

interface DesStageProps extends StageProps {
  branch: string
}

export class DesStage extends Stage {
  public readonly output: {[key: string]: Array<Stack>}

	constructor(scope: Construct, id: string, props: DesStageProps) {
		super(scope, id, props);

    const bucketImagesName = `des-images-initium`;
    const bucketImagesPublicName = `des-images-public-initium`;
    const bucketDataName = `des-data-initium`;

    const { branch = "develop" } = props

    const commonTags = { stage: branch }

    const isDevBranch = branch.includes("develop")

    new BucketStack(this, `BucketStack`, { tags: { ...commonTags, stack: "BucketStack" }, bucketImagesName, bucketImagesPublicName, bucketDataName});
    
    new DesProcessStack(this, 'DesProcessStack',{
      bucketImagesName:bucketImagesName,
      bucketImagesPublicName: bucketImagesPublicName,
      bucketDataName:bucketDataName
    });

    // new DesProcessStack(this, 'DesProcessStackGojeda',{
    //   bucketImagesName:bucketImagesName,
    //   bucketImagesPublicName: bucketImagesPublicName,
    //   bucketDataName:bucketDataName
    // }, '-gojeda');

    // new DesProcessStack(this, 'DesProcessStackDaquino',{
    //   bucketImagesName:bucketImagesName,
    //   bucketImagesPublicName: bucketImagesPublicName,
    //   bucketDataName:bucketDataName
    // }, '-daquino');

    new DesProcessStack(this, 'DesProcessStackYleon',{
      bucketImagesName:bucketImagesName,
      bucketImagesPublicName: bucketImagesPublicName,
      bucketDataName:bucketDataName
    }, '-yleon');

  }
}
