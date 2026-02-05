"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DesStage = void 0;
const aws_cdk_lib_1 = require("aws-cdk-lib");
const bucket_stack_1 = require("./bucket-stack");
const des_process_stack_1 = require("./des-process-stack");
class DesStage extends aws_cdk_lib_1.Stage {
    constructor(scope, id, props) {
        super(scope, id, props);
        const bucketImagesName = `des-images-initium`;
        const bucketImagesPublicName = `des-images-public-initium`;
        const bucketDataName = `des-data-initium`;
        const { branch = "develop" } = props;
        const commonTags = { stage: branch };
        const isDevBranch = branch.includes("develop");
        new bucket_stack_1.BucketStack(this, `BucketStack`, { tags: { ...commonTags, stack: "BucketStack" }, bucketImagesName, bucketImagesPublicName, bucketDataName });
        new des_process_stack_1.DesProcessStack(this, 'DesProcessStack', {
            bucketImagesName: bucketImagesName,
            bucketImagesPublicName: bucketImagesPublicName,
            bucketDataName: bucketDataName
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
        new des_process_stack_1.DesProcessStack(this, 'DesProcessStackYleon', {
            bucketImagesName: bucketImagesName,
            bucketImagesPublicName: bucketImagesPublicName,
            bucketDataName: bucketDataName
        }, '-yleon');
    }
}
exports.DesStage = DesStage;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGVzLXN0YWdlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiZGVzLXN0YWdlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQUFBLDZDQUF1RDtBQUV2RCxpREFBNkM7QUFDN0MsMkRBQXNEO0FBTXRELE1BQWEsUUFBUyxTQUFRLG1CQUFLO0lBR2xDLFlBQVksS0FBZ0IsRUFBRSxFQUFVLEVBQUUsS0FBb0I7UUFDN0QsS0FBSyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsS0FBSyxDQUFDLENBQUM7UUFFdEIsTUFBTSxnQkFBZ0IsR0FBRyxvQkFBb0IsQ0FBQztRQUM5QyxNQUFNLHNCQUFzQixHQUFHLDJCQUEyQixDQUFDO1FBQzNELE1BQU0sY0FBYyxHQUFHLGtCQUFrQixDQUFDO1FBRTFDLE1BQU0sRUFBRSxNQUFNLEdBQUcsU0FBUyxFQUFFLEdBQUcsS0FBSyxDQUFBO1FBRXBDLE1BQU0sVUFBVSxHQUFHLEVBQUUsS0FBSyxFQUFFLE1BQU0sRUFBRSxDQUFBO1FBRXBDLE1BQU0sV0FBVyxHQUFHLE1BQU0sQ0FBQyxRQUFRLENBQUMsU0FBUyxDQUFDLENBQUE7UUFFOUMsSUFBSSwwQkFBVyxDQUFDLElBQUksRUFBRSxhQUFhLEVBQUUsRUFBRSxJQUFJLEVBQUUsRUFBRSxHQUFHLFVBQVUsRUFBRSxLQUFLLEVBQUUsYUFBYSxFQUFFLEVBQUUsZ0JBQWdCLEVBQUUsc0JBQXNCLEVBQUUsY0FBYyxFQUFDLENBQUMsQ0FBQztRQUVqSixJQUFJLG1DQUFlLENBQUMsSUFBSSxFQUFFLGlCQUFpQixFQUFDO1lBQzFDLGdCQUFnQixFQUFDLGdCQUFnQjtZQUNqQyxzQkFBc0IsRUFBRSxzQkFBc0I7WUFDOUMsY0FBYyxFQUFDLGNBQWM7U0FDOUIsQ0FBQyxDQUFDO1FBRUgsc0RBQXNEO1FBQ3RELHVDQUF1QztRQUN2QyxvREFBb0Q7UUFDcEQsa0NBQWtDO1FBQ2xDLGlCQUFpQjtRQUVqQix1REFBdUQ7UUFDdkQsdUNBQXVDO1FBQ3ZDLG9EQUFvRDtRQUNwRCxrQ0FBa0M7UUFDbEMsa0JBQWtCO1FBRWxCLElBQUksbUNBQWUsQ0FBQyxJQUFJLEVBQUUsc0JBQXNCLEVBQUM7WUFDL0MsZ0JBQWdCLEVBQUMsZ0JBQWdCO1lBQ2pDLHNCQUFzQixFQUFFLHNCQUFzQjtZQUM5QyxjQUFjLEVBQUMsY0FBYztTQUM5QixFQUFFLFFBQVEsQ0FBQyxDQUFDO0lBRWYsQ0FBQztDQUNGO0FBM0NELDRCQTJDQyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IFN0YWNrLCBTdGFnZSwgU3RhZ2VQcm9wcyB9IGZyb20gXCJhd3MtY2RrLWxpYlwiO1xyXG5pbXBvcnQgeyBDb25zdHJ1Y3QgfSBmcm9tICdjb25zdHJ1Y3RzJztcclxuaW1wb3J0IHsgQnVja2V0U3RhY2sgfSBmcm9tICcuL2J1Y2tldC1zdGFjayc7XHJcbmltcG9ydCB7IERlc1Byb2Nlc3NTdGFjayB9IGZyb20gXCIuL2Rlcy1wcm9jZXNzLXN0YWNrXCI7XHJcblxyXG5pbnRlcmZhY2UgRGVzU3RhZ2VQcm9wcyBleHRlbmRzIFN0YWdlUHJvcHMge1xyXG4gIGJyYW5jaDogc3RyaW5nXHJcbn1cclxuXHJcbmV4cG9ydCBjbGFzcyBEZXNTdGFnZSBleHRlbmRzIFN0YWdlIHtcclxuICBwdWJsaWMgcmVhZG9ubHkgb3V0cHV0OiB7W2tleTogc3RyaW5nXTogQXJyYXk8U3RhY2s+fVxyXG5cclxuXHRjb25zdHJ1Y3RvcihzY29wZTogQ29uc3RydWN0LCBpZDogc3RyaW5nLCBwcm9wczogRGVzU3RhZ2VQcm9wcykge1xyXG5cdFx0c3VwZXIoc2NvcGUsIGlkLCBwcm9wcyk7XHJcblxyXG4gICAgY29uc3QgYnVja2V0SW1hZ2VzTmFtZSA9IGBkZXMtaW1hZ2VzLWluaXRpdW1gO1xyXG4gICAgY29uc3QgYnVja2V0SW1hZ2VzUHVibGljTmFtZSA9IGBkZXMtaW1hZ2VzLXB1YmxpYy1pbml0aXVtYDtcclxuICAgIGNvbnN0IGJ1Y2tldERhdGFOYW1lID0gYGRlcy1kYXRhLWluaXRpdW1gO1xyXG5cclxuICAgIGNvbnN0IHsgYnJhbmNoID0gXCJkZXZlbG9wXCIgfSA9IHByb3BzXHJcblxyXG4gICAgY29uc3QgY29tbW9uVGFncyA9IHsgc3RhZ2U6IGJyYW5jaCB9XHJcblxyXG4gICAgY29uc3QgaXNEZXZCcmFuY2ggPSBicmFuY2guaW5jbHVkZXMoXCJkZXZlbG9wXCIpXHJcblxyXG4gICAgbmV3IEJ1Y2tldFN0YWNrKHRoaXMsIGBCdWNrZXRTdGFja2AsIHsgdGFnczogeyAuLi5jb21tb25UYWdzLCBzdGFjazogXCJCdWNrZXRTdGFja1wiIH0sIGJ1Y2tldEltYWdlc05hbWUsIGJ1Y2tldEltYWdlc1B1YmxpY05hbWUsIGJ1Y2tldERhdGFOYW1lfSk7XHJcbiAgICBcclxuICAgIG5ldyBEZXNQcm9jZXNzU3RhY2sodGhpcywgJ0Rlc1Byb2Nlc3NTdGFjaycse1xyXG4gICAgICBidWNrZXRJbWFnZXNOYW1lOmJ1Y2tldEltYWdlc05hbWUsXHJcbiAgICAgIGJ1Y2tldEltYWdlc1B1YmxpY05hbWU6IGJ1Y2tldEltYWdlc1B1YmxpY05hbWUsXHJcbiAgICAgIGJ1Y2tldERhdGFOYW1lOmJ1Y2tldERhdGFOYW1lXHJcbiAgICB9KTtcclxuXHJcbiAgICAvLyBuZXcgRGVzUHJvY2Vzc1N0YWNrKHRoaXMsICdEZXNQcm9jZXNzU3RhY2tHb2plZGEnLHtcclxuICAgIC8vICAgYnVja2V0SW1hZ2VzTmFtZTpidWNrZXRJbWFnZXNOYW1lLFxyXG4gICAgLy8gICBidWNrZXRJbWFnZXNQdWJsaWNOYW1lOiBidWNrZXRJbWFnZXNQdWJsaWNOYW1lLFxyXG4gICAgLy8gICBidWNrZXREYXRhTmFtZTpidWNrZXREYXRhTmFtZVxyXG4gICAgLy8gfSwgJy1nb2plZGEnKTtcclxuXHJcbiAgICAvLyBuZXcgRGVzUHJvY2Vzc1N0YWNrKHRoaXMsICdEZXNQcm9jZXNzU3RhY2tEYXF1aW5vJyx7XHJcbiAgICAvLyAgIGJ1Y2tldEltYWdlc05hbWU6YnVja2V0SW1hZ2VzTmFtZSxcclxuICAgIC8vICAgYnVja2V0SW1hZ2VzUHVibGljTmFtZTogYnVja2V0SW1hZ2VzUHVibGljTmFtZSxcclxuICAgIC8vICAgYnVja2V0RGF0YU5hbWU6YnVja2V0RGF0YU5hbWVcclxuICAgIC8vIH0sICctZGFxdWlubycpO1xyXG5cclxuICAgIG5ldyBEZXNQcm9jZXNzU3RhY2sodGhpcywgJ0Rlc1Byb2Nlc3NTdGFja1lsZW9uJyx7XHJcbiAgICAgIGJ1Y2tldEltYWdlc05hbWU6YnVja2V0SW1hZ2VzTmFtZSxcclxuICAgICAgYnVja2V0SW1hZ2VzUHVibGljTmFtZTogYnVja2V0SW1hZ2VzUHVibGljTmFtZSxcclxuICAgICAgYnVja2V0RGF0YU5hbWU6YnVja2V0RGF0YU5hbWVcclxuICAgIH0sICcteWxlb24nKTtcclxuXHJcbiAgfVxyXG59XHJcbiJdfQ==