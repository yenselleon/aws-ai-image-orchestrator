import {
  aws_s3 as s3,
  Stack,
  StackProps,
  RemovalPolicy
} from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';

interface BucketStackProps extends StackProps {
  bucketImagesName: string,
  bucketImagesPublicName: string
  bucketDataName: string
}

export class BucketStack extends Stack {
  public readonly publicBucket: s3.Bucket
  constructor(scope: Construct, id: string, props: BucketStackProps, suffixDeveloper: string = "") {
    super(scope, id, props);

    /*Private Buckets*/
    new s3.Bucket(this, `${props.bucketDataName}${suffixDeveloper}`, {
      bucketName: `${props.bucketDataName}${suffixDeveloper}`,
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.RETAIN
    });

    new s3.Bucket(this, `${props.bucketImagesName}${suffixDeveloper}`, {
      bucketName: `${props.bucketImagesName}${suffixDeveloper}`,
      publicReadAccess: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.RETAIN
    });

    const publicBucket = new s3.Bucket(this, `${props.bucketImagesPublicName}${suffixDeveloper}`, {
      bucketName: `${props.bucketImagesPublicName}${suffixDeveloper}`,
      publicReadAccess: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ACLS,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.RETAIN,
      
    });

    const publickBucketPermission = new iam.PolicyStatement({
      sid: "PublicRead",
      principals: [ new iam.AnyPrincipal],
      actions: [
        "s3:GetObject", 
      ],
      effect: iam.Effect.ALLOW,
      resources: [`arn:aws:s3:::${props.bucketImagesPublicName}${suffixDeveloper}/*`],
    })
  

    publicBucket.addToResourcePolicy(publickBucketPermission)

  }
}
