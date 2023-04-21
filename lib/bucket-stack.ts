import {
  aws_s3 as s3,
  Stack,
  StackProps,
  RemovalPolicy,
  Duration
} from 'aws-cdk-lib';
import { Construct } from 'constructs';

export class BucketStack extends Stack {
  public readonly publicBucket: s3.Bucket
  constructor(scope: Construct, id: string, props: StackProps, suffixDeveloper: string = "") {
    super(scope, id, props);

    /*Private Bucket*/
    new s3.Bucket(this, `des-data${suffixDeveloper}`, {
      bucketName: `des-data-${Stack.of(this).account}-${Stack.of(this).region}${suffixDeveloper}`,
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.RETAIN
    });

    new s3.Bucket(this, `des-images${suffixDeveloper}`, {
      bucketName: `des-images-${Stack.of(this).account}-${Stack.of(this).region}${suffixDeveloper}`,
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.RETAIN
    });

  }
}
