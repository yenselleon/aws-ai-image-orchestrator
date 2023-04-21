import { Construct } from "constructs";
import { CodePipeline, CodePipelineSource, ShellStep } from "aws-cdk-lib/pipelines";
import { DesStage } from "./des-stage";
import { Stack, StackProps } from "aws-cdk-lib";

interface PipelineStackProps extends StackProps {
  connectionArn: string,
  branch: string,
  repo: string,
  owner: string
}
export class PipelineStack extends Stack {
  constructor(scope: Construct, id: string, props: PipelineStackProps) {
    super(scope, id, props);

    const { branch, owner, repo, connectionArn } = props

    const pipeline = new CodePipeline(this, `${repo}-${branch}-pipeline`, {
      selfMutation: true,
      synth: new ShellStep('Synth', {
        input: CodePipelineSource.connection(`${owner}/${repo}`, branch, { connectionArn }),
        commands: [
          'npm ci --cache .npm',
          'npm run build',
          'npx cdk synth',
        ]
      })
    })

    const pipelineStage = pipeline.addStage(new DesStage(this, branch, { branch }))
  }
}
