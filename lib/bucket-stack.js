"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BucketStack = void 0;
const aws_cdk_lib_1 = require("aws-cdk-lib");
const iam = require("aws-cdk-lib/aws-iam");
class BucketStack extends aws_cdk_lib_1.Stack {
    constructor(scope, id, props, suffixDeveloper = "") {
        super(scope, id, props);
        /*Private Buckets*/
        new aws_cdk_lib_1.aws_s3.Bucket(this, `${props.bucketDataName}${suffixDeveloper}`, {
            bucketName: `${props.bucketDataName}${suffixDeveloper}`,
            publicReadAccess: false,
            blockPublicAccess: aws_cdk_lib_1.aws_s3.BlockPublicAccess.BLOCK_ALL,
            encryption: aws_cdk_lib_1.aws_s3.BucketEncryption.S3_MANAGED,
            enforceSSL: true,
            removalPolicy: aws_cdk_lib_1.RemovalPolicy.RETAIN
        });
        new aws_cdk_lib_1.aws_s3.Bucket(this, `${props.bucketImagesName}${suffixDeveloper}`, {
            bucketName: `${props.bucketImagesName}${suffixDeveloper}`,
            publicReadAccess: false,
            blockPublicAccess: aws_cdk_lib_1.aws_s3.BlockPublicAccess.BLOCK_ALL,
            encryption: aws_cdk_lib_1.aws_s3.BucketEncryption.S3_MANAGED,
            enforceSSL: true,
            removalPolicy: aws_cdk_lib_1.RemovalPolicy.RETAIN
        });
        const publicBucket = new aws_cdk_lib_1.aws_s3.Bucket(this, `${props.bucketImagesPublicName}${suffixDeveloper}`, {
            bucketName: `${props.bucketImagesPublicName}${suffixDeveloper}`,
            publicReadAccess: true,
            blockPublicAccess: aws_cdk_lib_1.aws_s3.BlockPublicAccess.BLOCK_ACLS,
            encryption: aws_cdk_lib_1.aws_s3.BucketEncryption.S3_MANAGED,
            enforceSSL: true,
            removalPolicy: aws_cdk_lib_1.RemovalPolicy.RETAIN,
        });
        const publickBucketPermission = new iam.PolicyStatement({
            sid: "PublicRead",
            principals: [new iam.AnyPrincipal],
            actions: [
                "s3:GetObject",
            ],
            effect: iam.Effect.ALLOW,
            resources: [`arn:aws:s3:::${props.bucketImagesPublicName}${suffixDeveloper}/*`],
        });
        publicBucket.addToResourcePolicy(publickBucketPermission);
    }
}
exports.BucketStack = BucketStack;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYnVja2V0LXN0YWNrLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiYnVja2V0LXN0YWNrLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLDZDQUtxQjtBQUVyQiwyQ0FBMkM7QUFRM0MsTUFBYSxXQUFZLFNBQVEsbUJBQUs7SUFFcEMsWUFBWSxLQUFnQixFQUFFLEVBQVUsRUFBRSxLQUF1QixFQUFFLGtCQUEwQixFQUFFO1FBQzdGLEtBQUssQ0FBQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEtBQUssQ0FBQyxDQUFDO1FBRXhCLG1CQUFtQjtRQUNuQixJQUFJLG9CQUFFLENBQUMsTUFBTSxDQUFDLElBQUksRUFBRSxHQUFHLEtBQUssQ0FBQyxjQUFjLEdBQUcsZUFBZSxFQUFFLEVBQUU7WUFDL0QsVUFBVSxFQUFFLEdBQUcsS0FBSyxDQUFDLGNBQWMsR0FBRyxlQUFlLEVBQUU7WUFDdkQsZ0JBQWdCLEVBQUUsS0FBSztZQUN2QixpQkFBaUIsRUFBRSxvQkFBRSxDQUFDLGlCQUFpQixDQUFDLFNBQVM7WUFDakQsVUFBVSxFQUFFLG9CQUFFLENBQUMsZ0JBQWdCLENBQUMsVUFBVTtZQUMxQyxVQUFVLEVBQUUsSUFBSTtZQUNoQixhQUFhLEVBQUUsMkJBQWEsQ0FBQyxNQUFNO1NBQ3BDLENBQUMsQ0FBQztRQUVILElBQUksb0JBQUUsQ0FBQyxNQUFNLENBQUMsSUFBSSxFQUFFLEdBQUcsS0FBSyxDQUFDLGdCQUFnQixHQUFHLGVBQWUsRUFBRSxFQUFFO1lBQ2pFLFVBQVUsRUFBRSxHQUFHLEtBQUssQ0FBQyxnQkFBZ0IsR0FBRyxlQUFlLEVBQUU7WUFDekQsZ0JBQWdCLEVBQUUsS0FBSztZQUN2QixpQkFBaUIsRUFBRSxvQkFBRSxDQUFDLGlCQUFpQixDQUFDLFNBQVM7WUFDakQsVUFBVSxFQUFFLG9CQUFFLENBQUMsZ0JBQWdCLENBQUMsVUFBVTtZQUMxQyxVQUFVLEVBQUUsSUFBSTtZQUNoQixhQUFhLEVBQUUsMkJBQWEsQ0FBQyxNQUFNO1NBQ3BDLENBQUMsQ0FBQztRQUVILE1BQU0sWUFBWSxHQUFHLElBQUksb0JBQUUsQ0FBQyxNQUFNLENBQUMsSUFBSSxFQUFFLEdBQUcsS0FBSyxDQUFDLHNCQUFzQixHQUFHLGVBQWUsRUFBRSxFQUFFO1lBQzVGLFVBQVUsRUFBRSxHQUFHLEtBQUssQ0FBQyxzQkFBc0IsR0FBRyxlQUFlLEVBQUU7WUFDL0QsZ0JBQWdCLEVBQUUsSUFBSTtZQUN0QixpQkFBaUIsRUFBRSxvQkFBRSxDQUFDLGlCQUFpQixDQUFDLFVBQVU7WUFDbEQsVUFBVSxFQUFFLG9CQUFFLENBQUMsZ0JBQWdCLENBQUMsVUFBVTtZQUMxQyxVQUFVLEVBQUUsSUFBSTtZQUNoQixhQUFhLEVBQUUsMkJBQWEsQ0FBQyxNQUFNO1NBRXBDLENBQUMsQ0FBQztRQUVILE1BQU0sdUJBQXVCLEdBQUcsSUFBSSxHQUFHLENBQUMsZUFBZSxDQUFDO1lBQ3RELEdBQUcsRUFBRSxZQUFZO1lBQ2pCLFVBQVUsRUFBRSxDQUFFLElBQUksR0FBRyxDQUFDLFlBQVksQ0FBQztZQUNuQyxPQUFPLEVBQUU7Z0JBQ1AsY0FBYzthQUNmO1lBQ0QsTUFBTSxFQUFFLEdBQUcsQ0FBQyxNQUFNLENBQUMsS0FBSztZQUN4QixTQUFTLEVBQUUsQ0FBQyxnQkFBZ0IsS0FBSyxDQUFDLHNCQUFzQixHQUFHLGVBQWUsSUFBSSxDQUFDO1NBQ2hGLENBQUMsQ0FBQTtRQUdGLFlBQVksQ0FBQyxtQkFBbUIsQ0FBQyx1QkFBdUIsQ0FBQyxDQUFBO0lBRTNELENBQUM7Q0FDRjtBQWhERCxrQ0FnREMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge1xyXG4gIGF3c19zMyBhcyBzMyxcclxuICBTdGFjayxcclxuICBTdGFja1Byb3BzLFxyXG4gIFJlbW92YWxQb2xpY3lcclxufSBmcm9tICdhd3MtY2RrLWxpYic7XHJcbmltcG9ydCB7IENvbnN0cnVjdCB9IGZyb20gJ2NvbnN0cnVjdHMnO1xyXG5pbXBvcnQgKiBhcyBpYW0gZnJvbSAnYXdzLWNkay1saWIvYXdzLWlhbSc7XHJcblxyXG5pbnRlcmZhY2UgQnVja2V0U3RhY2tQcm9wcyBleHRlbmRzIFN0YWNrUHJvcHMge1xyXG4gIGJ1Y2tldEltYWdlc05hbWU6IHN0cmluZyxcclxuICBidWNrZXRJbWFnZXNQdWJsaWNOYW1lOiBzdHJpbmdcclxuICBidWNrZXREYXRhTmFtZTogc3RyaW5nXHJcbn1cclxuXHJcbmV4cG9ydCBjbGFzcyBCdWNrZXRTdGFjayBleHRlbmRzIFN0YWNrIHtcclxuICBwdWJsaWMgcmVhZG9ubHkgcHVibGljQnVja2V0OiBzMy5CdWNrZXRcclxuICBjb25zdHJ1Y3RvcihzY29wZTogQ29uc3RydWN0LCBpZDogc3RyaW5nLCBwcm9wczogQnVja2V0U3RhY2tQcm9wcywgc3VmZml4RGV2ZWxvcGVyOiBzdHJpbmcgPSBcIlwiKSB7XHJcbiAgICBzdXBlcihzY29wZSwgaWQsIHByb3BzKTtcclxuXHJcbiAgICAvKlByaXZhdGUgQnVja2V0cyovXHJcbiAgICBuZXcgczMuQnVja2V0KHRoaXMsIGAke3Byb3BzLmJ1Y2tldERhdGFOYW1lfSR7c3VmZml4RGV2ZWxvcGVyfWAsIHtcclxuICAgICAgYnVja2V0TmFtZTogYCR7cHJvcHMuYnVja2V0RGF0YU5hbWV9JHtzdWZmaXhEZXZlbG9wZXJ9YCxcclxuICAgICAgcHVibGljUmVhZEFjY2VzczogZmFsc2UsXHJcbiAgICAgIGJsb2NrUHVibGljQWNjZXNzOiBzMy5CbG9ja1B1YmxpY0FjY2Vzcy5CTE9DS19BTEwsXHJcbiAgICAgIGVuY3J5cHRpb246IHMzLkJ1Y2tldEVuY3J5cHRpb24uUzNfTUFOQUdFRCxcclxuICAgICAgZW5mb3JjZVNTTDogdHJ1ZSxcclxuICAgICAgcmVtb3ZhbFBvbGljeTogUmVtb3ZhbFBvbGljeS5SRVRBSU5cclxuICAgIH0pO1xyXG5cclxuICAgIG5ldyBzMy5CdWNrZXQodGhpcywgYCR7cHJvcHMuYnVja2V0SW1hZ2VzTmFtZX0ke3N1ZmZpeERldmVsb3Blcn1gLCB7XHJcbiAgICAgIGJ1Y2tldE5hbWU6IGAke3Byb3BzLmJ1Y2tldEltYWdlc05hbWV9JHtzdWZmaXhEZXZlbG9wZXJ9YCxcclxuICAgICAgcHVibGljUmVhZEFjY2VzczogZmFsc2UsXHJcbiAgICAgIGJsb2NrUHVibGljQWNjZXNzOiBzMy5CbG9ja1B1YmxpY0FjY2Vzcy5CTE9DS19BTEwsXHJcbiAgICAgIGVuY3J5cHRpb246IHMzLkJ1Y2tldEVuY3J5cHRpb24uUzNfTUFOQUdFRCxcclxuICAgICAgZW5mb3JjZVNTTDogdHJ1ZSxcclxuICAgICAgcmVtb3ZhbFBvbGljeTogUmVtb3ZhbFBvbGljeS5SRVRBSU5cclxuICAgIH0pO1xyXG5cclxuICAgIGNvbnN0IHB1YmxpY0J1Y2tldCA9IG5ldyBzMy5CdWNrZXQodGhpcywgYCR7cHJvcHMuYnVja2V0SW1hZ2VzUHVibGljTmFtZX0ke3N1ZmZpeERldmVsb3Blcn1gLCB7XHJcbiAgICAgIGJ1Y2tldE5hbWU6IGAke3Byb3BzLmJ1Y2tldEltYWdlc1B1YmxpY05hbWV9JHtzdWZmaXhEZXZlbG9wZXJ9YCxcclxuICAgICAgcHVibGljUmVhZEFjY2VzczogdHJ1ZSxcclxuICAgICAgYmxvY2tQdWJsaWNBY2Nlc3M6IHMzLkJsb2NrUHVibGljQWNjZXNzLkJMT0NLX0FDTFMsXHJcbiAgICAgIGVuY3J5cHRpb246IHMzLkJ1Y2tldEVuY3J5cHRpb24uUzNfTUFOQUdFRCxcclxuICAgICAgZW5mb3JjZVNTTDogdHJ1ZSxcclxuICAgICAgcmVtb3ZhbFBvbGljeTogUmVtb3ZhbFBvbGljeS5SRVRBSU4sXHJcbiAgICAgIFxyXG4gICAgfSk7XHJcblxyXG4gICAgY29uc3QgcHVibGlja0J1Y2tldFBlcm1pc3Npb24gPSBuZXcgaWFtLlBvbGljeVN0YXRlbWVudCh7XHJcbiAgICAgIHNpZDogXCJQdWJsaWNSZWFkXCIsXHJcbiAgICAgIHByaW5jaXBhbHM6IFsgbmV3IGlhbS5BbnlQcmluY2lwYWxdLFxyXG4gICAgICBhY3Rpb25zOiBbXHJcbiAgICAgICAgXCJzMzpHZXRPYmplY3RcIiwgXHJcbiAgICAgIF0sXHJcbiAgICAgIGVmZmVjdDogaWFtLkVmZmVjdC5BTExPVyxcclxuICAgICAgcmVzb3VyY2VzOiBbYGFybjphd3M6czM6Ojoke3Byb3BzLmJ1Y2tldEltYWdlc1B1YmxpY05hbWV9JHtzdWZmaXhEZXZlbG9wZXJ9LypgXSxcclxuICAgIH0pXHJcbiAgXHJcblxyXG4gICAgcHVibGljQnVja2V0LmFkZFRvUmVzb3VyY2VQb2xpY3kocHVibGlja0J1Y2tldFBlcm1pc3Npb24pXHJcblxyXG4gIH1cclxufVxyXG4iXX0=