#!/usr/bin/env node
import 'source-map-support/register'
import { App } from 'aws-cdk-lib'
import { PipelineStack } from '../lib/pipeline-stack'

const stages = [
  {
    env: {
      account: "575492523783",
      region: "eu-west-1"
    }    ,
    branch: "develop",
    codestarConnectionArn: "arn:aws:codestar-connections:eu-west-1:575492523783:connection/87457416-895a-46e7-a949-04e9ccd8491e",
    repo: "des-proyecto-secreto",
    owner: "initiumsoftware"
  }
]

const app = new App()

const commonTags = {}

const pipelineStacks = stages.map(({ env, branch, codestarConnectionArn: connectionArn, repo, owner }) =>
  new PipelineStack(
    app,
    `des-${branch}-pipeline`,
    {
      env,
      tags: {
        ...commonTags,
        stage: branch
      },
      connectionArn,
      branch,
      repo,
      owner
    }
  )
)
