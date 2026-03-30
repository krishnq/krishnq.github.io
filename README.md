# Personal Website

A personal website built with SvelteKit, deployed to AWS via CDK.

## Architecture

```
User → Route53 → CloudFront (HTTPS) → S3 (private, OAC)
```

- **Frontend**: SvelteKit with `adapter-static` — builds to a fully static site
- **CDN**: CloudFront distribution with HTTPS redirect, custom domain, and OAC
- **Storage**: Private S3 bucket (no public access) — only CloudFront can read via OAC
- **TLS**: ACM certificate in `us-east-1` with DNS validation via Route53
- **DNS**: Route53 A + AAAA alias records pointing to CloudFront

## Project Structure

```
.
├── web/        # SvelteKit app (adapter-static)
├── infra/      # AWS CDK app (TypeScript)
└── package.json
```

## Prerequisites

- Node.js 18+
- AWS CLI configured with appropriate credentials
- A Route53 hosted zone for your domain
- AWS CDK CLI: `npm install -g aws-cdk`

## Getting Started

```bash
# Install all dependencies
npm install

# Start local dev server
npm run dev

# Build the web app
npm run build:web

# Synthesize CDK (inspect generated CloudFormation)
npm run synth

# Deploy to AWS
npm run deploy
```

## Configuration

Edit `infra/bin/infra.ts` to set your domain name and subdomain:

```ts
const config: WebsiteConfig = {
  domainName: 'example.com',   // Your apex domain (must have a Route53 hosted zone)
  subDomain: 'www',            // Subdomain prefix (set to '' for apex only)
};
```

## Deployment

First-time deployment bootstraps CDK and deploys the stack:

```bash
cdk bootstrap aws://ACCOUNT_ID/REGION
npm run deploy
```

Subsequent deployments after changing the site:

```bash
npm run build  # builds web + synths infra
npm run deploy
```
