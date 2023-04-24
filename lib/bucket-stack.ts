import {
  aws_s3 as s3,
  Stack,
  StackProps,
  RemovalPolicy
} from 'aws-cdk-lib';
import { Construct } from 'constructs';

interface BucketStackProps extends StackProps {
  bucketImagesName: string,
  bucketDataName: string
}

export class BucketStack extends Stack {
  public readonly publicBucket: s3.Bucket
  constructor(scope: Construct, id: string, props: BucketStackProps, suffixDeveloper: string = "") {
    super(scope, id, props);

    /*Private Buckets*/
    new s3.Bucket(this, props.bucketDataName, {
      bucketName: props.bucketDataName,
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.RETAIN
    });

    new s3.Bucket(this, props.bucketImagesName, {
      bucketName: props.bucketImagesName,
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.RETAIN
    });

  }
}
