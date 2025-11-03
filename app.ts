#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { EcsHelloWorldStack } from './lib/ecs-hello-world-stack';

const app = new cdk.App();
new EcsHelloWorldStack(app, 'EcsHelloWorldStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
