#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("source-map-support/register");
const aws_cdk_lib_1 = require("aws-cdk-lib");
const pipeline_stack_1 = require("../lib/pipeline-stack");
const stages = [
    {
        env: {
            account: "575492523783",
            region: "eu-west-1"
        },
        branch: "master",
        codestarConnectionArn: "arn:aws:codestar-connections:eu-west-1:575492523783:connection/87457416-895a-46e7-a949-04e9ccd8491e",
        repo: "des-proyecto-secreto",
        owner: "initiumsoftware"
    }
];
const app = new aws_cdk_lib_1.App();
const commonTags = {};
const pipelineStacks = stages.map(({ env, branch, codestarConnectionArn: connectionArn, repo, owner }) => new pipeline_stack_1.PipelineStack(app, `des-${branch}-pipeline`, {
    env,
    tags: {
        ...commonTags,
        stage: branch
    },
    connectionArn,
    branch,
    repo,
    owner
}));
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGVzLWJhY2tlbmQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyJkZXMtYmFja2VuZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSx1Q0FBb0M7QUFDcEMsNkNBQWlDO0FBQ2pDLDBEQUFxRDtBQUVyRCxNQUFNLE1BQU0sR0FBRztJQUNiO1FBQ0UsR0FBRyxFQUFFO1lBQ0gsT0FBTyxFQUFFLGNBQWM7WUFDdkIsTUFBTSxFQUFFLFdBQVc7U0FDcEI7UUFDRCxNQUFNLEVBQUUsUUFBUTtRQUNoQixxQkFBcUIsRUFBRSxxR0FBcUc7UUFDNUgsSUFBSSxFQUFFLHNCQUFzQjtRQUM1QixLQUFLLEVBQUUsaUJBQWlCO0tBQ3pCO0NBQ0YsQ0FBQTtBQUVELE1BQU0sR0FBRyxHQUFHLElBQUksaUJBQUcsRUFBRSxDQUFBO0FBRXJCLE1BQU0sVUFBVSxHQUFHLEVBQUUsQ0FBQTtBQUVyQixNQUFNLGNBQWMsR0FBRyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsRUFBRSxHQUFHLEVBQUUsTUFBTSxFQUFFLHFCQUFxQixFQUFFLGFBQWEsRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFFLEVBQUUsRUFBRSxDQUN2RyxJQUFJLDhCQUFhLENBQ2YsR0FBRyxFQUNILE9BQU8sTUFBTSxXQUFXLEVBQ3hCO0lBQ0UsR0FBRztJQUNILElBQUksRUFBRTtRQUNKLEdBQUcsVUFBVTtRQUNiLEtBQUssRUFBRSxNQUFNO0tBQ2Q7SUFDRCxhQUFhO0lBQ2IsTUFBTTtJQUNOLElBQUk7SUFDSixLQUFLO0NBQ04sQ0FDRixDQUNGLENBQUEiLCJzb3VyY2VzQ29udGVudCI6WyIjIS91c3IvYmluL2VudiBub2RlXHJcbmltcG9ydCAnc291cmNlLW1hcC1zdXBwb3J0L3JlZ2lzdGVyJ1xyXG5pbXBvcnQgeyBBcHAgfSBmcm9tICdhd3MtY2RrLWxpYidcclxuaW1wb3J0IHsgUGlwZWxpbmVTdGFjayB9IGZyb20gJy4uL2xpYi9waXBlbGluZS1zdGFjaydcclxuXHJcbmNvbnN0IHN0YWdlcyA9IFtcclxuICB7XHJcbiAgICBlbnY6IHtcclxuICAgICAgYWNjb3VudDogXCI1NzU0OTI1MjM3ODNcIixcclxuICAgICAgcmVnaW9uOiBcImV1LXdlc3QtMVwiXHJcbiAgICB9ICAgICxcclxuICAgIGJyYW5jaDogXCJtYXN0ZXJcIixcclxuICAgIGNvZGVzdGFyQ29ubmVjdGlvbkFybjogXCJhcm46YXdzOmNvZGVzdGFyLWNvbm5lY3Rpb25zOmV1LXdlc3QtMTo1NzU0OTI1MjM3ODM6Y29ubmVjdGlvbi84NzQ1NzQxNi04OTVhLTQ2ZTctYTk0OS0wNGU5Y2NkODQ5MWVcIixcclxuICAgIHJlcG86IFwiZGVzLXByb3llY3RvLXNlY3JldG9cIixcclxuICAgIG93bmVyOiBcImluaXRpdW1zb2Z0d2FyZVwiXHJcbiAgfVxyXG5dXHJcblxyXG5jb25zdCBhcHAgPSBuZXcgQXBwKClcclxuXHJcbmNvbnN0IGNvbW1vblRhZ3MgPSB7fVxyXG5cclxuY29uc3QgcGlwZWxpbmVTdGFja3MgPSBzdGFnZXMubWFwKCh7IGVudiwgYnJhbmNoLCBjb2Rlc3RhckNvbm5lY3Rpb25Bcm46IGNvbm5lY3Rpb25Bcm4sIHJlcG8sIG93bmVyIH0pID0+XHJcbiAgbmV3IFBpcGVsaW5lU3RhY2soXHJcbiAgICBhcHAsXHJcbiAgICBgZGVzLSR7YnJhbmNofS1waXBlbGluZWAsXHJcbiAgICB7XHJcbiAgICAgIGVudixcclxuICAgICAgdGFnczoge1xyXG4gICAgICAgIC4uLmNvbW1vblRhZ3MsXHJcbiAgICAgICAgc3RhZ2U6IGJyYW5jaFxyXG4gICAgICB9LFxyXG4gICAgICBjb25uZWN0aW9uQXJuLFxyXG4gICAgICBicmFuY2gsXHJcbiAgICAgIHJlcG8sXHJcbiAgICAgIG93bmVyXHJcbiAgICB9XHJcbiAgKVxyXG4pXHJcbiJdfQ==