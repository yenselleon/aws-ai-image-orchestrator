"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PipelineStack = void 0;
const pipelines_1 = require("aws-cdk-lib/pipelines");
const des_stage_1 = require("./des-stage");
const aws_cdk_lib_1 = require("aws-cdk-lib");
class PipelineStack extends aws_cdk_lib_1.Stack {
    constructor(scope, id, props) {
        super(scope, id, props);
        const { branch, owner, repo, connectionArn } = props;
        const pipeline = new pipelines_1.CodePipeline(this, `${repo}-${branch}-pipeline`, {
            selfMutation: true,
            synth: new pipelines_1.ShellStep('Synth', {
                input: pipelines_1.CodePipelineSource.connection(`${owner}/${repo}`, branch, { connectionArn }),
                commands: [
                    'npm ci --cache .npm',
                    'npm run build',
                    'npx cdk synth',
                ]
            })
        });
        const pipelineStage = pipeline.addStage(new des_stage_1.DesStage(this, branch, { branch }));
    }
}
exports.PipelineStack = PipelineStack;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicGlwZWxpbmUtc3RhY2suanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyJwaXBlbGluZS1zdGFjay50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7QUFDQSxxREFBb0Y7QUFDcEYsMkNBQXVDO0FBQ3ZDLDZDQUFnRDtBQVFoRCxNQUFhLGFBQWMsU0FBUSxtQkFBSztJQUN0QyxZQUFZLEtBQWdCLEVBQUUsRUFBVSxFQUFFLEtBQXlCO1FBQ2pFLEtBQUssQ0FBQyxLQUFLLEVBQUUsRUFBRSxFQUFFLEtBQUssQ0FBQyxDQUFDO1FBRXhCLE1BQU0sRUFBRSxNQUFNLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxhQUFhLEVBQUUsR0FBRyxLQUFLLENBQUE7UUFFcEQsTUFBTSxRQUFRLEdBQUcsSUFBSSx3QkFBWSxDQUFDLElBQUksRUFBRSxHQUFHLElBQUksSUFBSSxNQUFNLFdBQVcsRUFBRTtZQUNwRSxZQUFZLEVBQUUsSUFBSTtZQUNsQixLQUFLLEVBQUUsSUFBSSxxQkFBUyxDQUFDLE9BQU8sRUFBRTtnQkFDNUIsS0FBSyxFQUFFLDhCQUFrQixDQUFDLFVBQVUsQ0FBQyxHQUFHLEtBQUssSUFBSSxJQUFJLEVBQUUsRUFBRSxNQUFNLEVBQUUsRUFBRSxhQUFhLEVBQUUsQ0FBQztnQkFDbkYsUUFBUSxFQUFFO29CQUNSLHFCQUFxQjtvQkFDckIsZUFBZTtvQkFDZixlQUFlO2lCQUNoQjthQUNGLENBQUM7U0FDSCxDQUFDLENBQUE7UUFFRixNQUFNLGFBQWEsR0FBRyxRQUFRLENBQUMsUUFBUSxDQUFDLElBQUksb0JBQVEsQ0FBQyxJQUFJLEVBQUUsTUFBTSxFQUFFLEVBQUUsTUFBTSxFQUFFLENBQUMsQ0FBQyxDQUFBO0lBQ2pGLENBQUM7Q0FDRjtBQXBCRCxzQ0FvQkMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBDb25zdHJ1Y3QgfSBmcm9tIFwiY29uc3RydWN0c1wiO1xyXG5pbXBvcnQgeyBDb2RlUGlwZWxpbmUsIENvZGVQaXBlbGluZVNvdXJjZSwgU2hlbGxTdGVwIH0gZnJvbSBcImF3cy1jZGstbGliL3BpcGVsaW5lc1wiO1xyXG5pbXBvcnQgeyBEZXNTdGFnZSB9IGZyb20gXCIuL2Rlcy1zdGFnZVwiO1xyXG5pbXBvcnQgeyBTdGFjaywgU3RhY2tQcm9wcyB9IGZyb20gXCJhd3MtY2RrLWxpYlwiO1xyXG5cclxuaW50ZXJmYWNlIFBpcGVsaW5lU3RhY2tQcm9wcyBleHRlbmRzIFN0YWNrUHJvcHMge1xyXG4gIGNvbm5lY3Rpb25Bcm46IHN0cmluZyxcclxuICBicmFuY2g6IHN0cmluZyxcclxuICByZXBvOiBzdHJpbmcsXHJcbiAgb3duZXI6IHN0cmluZ1xyXG59XHJcbmV4cG9ydCBjbGFzcyBQaXBlbGluZVN0YWNrIGV4dGVuZHMgU3RhY2sge1xyXG4gIGNvbnN0cnVjdG9yKHNjb3BlOiBDb25zdHJ1Y3QsIGlkOiBzdHJpbmcsIHByb3BzOiBQaXBlbGluZVN0YWNrUHJvcHMpIHtcclxuICAgIHN1cGVyKHNjb3BlLCBpZCwgcHJvcHMpO1xyXG5cclxuICAgIGNvbnN0IHsgYnJhbmNoLCBvd25lciwgcmVwbywgY29ubmVjdGlvbkFybiB9ID0gcHJvcHNcclxuXHJcbiAgICBjb25zdCBwaXBlbGluZSA9IG5ldyBDb2RlUGlwZWxpbmUodGhpcywgYCR7cmVwb30tJHticmFuY2h9LXBpcGVsaW5lYCwge1xyXG4gICAgICBzZWxmTXV0YXRpb246IHRydWUsXHJcbiAgICAgIHN5bnRoOiBuZXcgU2hlbGxTdGVwKCdTeW50aCcsIHtcclxuICAgICAgICBpbnB1dDogQ29kZVBpcGVsaW5lU291cmNlLmNvbm5lY3Rpb24oYCR7b3duZXJ9LyR7cmVwb31gLCBicmFuY2gsIHsgY29ubmVjdGlvbkFybiB9KSxcclxuICAgICAgICBjb21tYW5kczogW1xyXG4gICAgICAgICAgJ25wbSBjaSAtLWNhY2hlIC5ucG0nLFxyXG4gICAgICAgICAgJ25wbSBydW4gYnVpbGQnLFxyXG4gICAgICAgICAgJ25weCBjZGsgc3ludGgnLFxyXG4gICAgICAgIF1cclxuICAgICAgfSlcclxuICAgIH0pXHJcblxyXG4gICAgY29uc3QgcGlwZWxpbmVTdGFnZSA9IHBpcGVsaW5lLmFkZFN0YWdlKG5ldyBEZXNTdGFnZSh0aGlzLCBicmFuY2gsIHsgYnJhbmNoIH0pKVxyXG4gIH1cclxufVxyXG4iXX0=