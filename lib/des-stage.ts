import { Stack, Stage, StageProps } from "aws-cdk-lib";
import { Construct } from 'constructs';
import { BucketStack } from './bucket-stack';
import { UploadImageStack } from "./upload-image-stack";

interface DesStageProps extends StageProps {
  branch: string
}

export class DesStage extends Stage {
  public readonly output: {[key: string]: Array<Stack>}

	constructor(scope: Construct, id: string, props: DesStageProps) {
		super(scope, id, props);

    const { branch = "develop" } = props

    const commonTags = { stage: branch }

    const isDevBranch = branch.includes("develop")

    const bucketStack = new BucketStack(this, `BucketStack`, { tags: { ...commonTags, stack: "BucketStack" }});
     
    // const uploadImageStack = new UploadImageStack(this, 'UploadImageStack')

  }
}
