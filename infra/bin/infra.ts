#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { WebsiteStack, WebsiteConfig } from '../lib/website-stack';

const app = new cdk.App();

// ── Configuration ─────────────────────────────────────────────────────────────
// Update these values before deploying.
// domainName must match an existing Route53 hosted zone in your account.
const config: WebsiteConfig = {
  domainName: 'example.com',  // apex domain — must have a Route53 hosted zone
  subDomain: 'www',           // set to '' to serve from the apex domain only
};

// ── Stack ─────────────────────────────────────────────────────────────────────
new WebsiteStack(app, 'PersonalWebsiteStack', {
  config,

  // The stack itself lives in your default region (e.g. us-east-2 / eu-west-1).
  // The ACM certificate is always created in us-east-1 (required by CloudFront).
  // CDK's CrossRegionReferences feature handles the cross-region wiring automatically.
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },

  crossRegionReferences: true,

  description: 'Personal website: S3 + CloudFront + ACM + Route53',

  tags: {
    Project: 'PersonalWebsite',
    ManagedBy: 'CDK',
  },
});

app.synth();
