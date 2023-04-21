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
    branch: "master",
    codestarConnectionArn: "arn:aws:codestar-connections:eu-west-1:575492523783:connection/473b750a-3e6f-4ae1-80b5-0a62a1c5c8dc",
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
