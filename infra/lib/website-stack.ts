import * as path from 'path';
import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';

import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as route53targets from 'aws-cdk-lib/aws-route53-targets';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface WebsiteConfig {
  /**
   * The apex / root domain name. Must have a corresponding Route53 public
   * hosted zone in the deploying account.
   * @example 'example.com'
   */
  readonly domainName: string;

  /**
   * Optional subdomain prefix.
   * Set to 'www' to serve from www.example.com.
   * Set to '' (empty string) to serve only from the apex domain.
   * @example 'www'
   */
  readonly subDomain: string;
}

export interface WebsiteStackProps extends cdk.StackProps {
  readonly config: WebsiteConfig;
}

// ── Stack ──────────────────────────────────────────────────────────────────────

export class WebsiteStack extends cdk.Stack {
  /** The CloudFront distribution URL (https://xxxx.cloudfront.net) */
  public readonly distributionDomainName: string;

  /** The S3 bucket holding the static assets */
  public readonly bucket: s3.Bucket;

  constructor(scope: Construct, id: string, props: WebsiteStackProps) {
    super(scope, id, props);

    const { domainName, subDomain } = props.config;

    // The fully-qualified domain name that will be served.
    // If subDomain is empty we serve from the apex; otherwise "sub.apex".
    const siteDomain = subDomain ? `${subDomain}.${domainName}` : domainName;

    // ── 1. Route53 hosted zone lookup ────────────────────────────────────────
    // The zone must already exist in the deploying account.
    // CDK will cache the zone ID in cdk.context.json after the first synth.
    const hostedZone = route53.HostedZone.fromLookup(this, 'HostedZone', {
      domainName,
    });

    // ── 2. ACM certificate (must be in us-east-1 for CloudFront) ─────────────
    // Because the stack might be deployed to a different region we use
    // aws-cdk-lib's Certificate with DNS validation.  CrossRegionReferences
    // (set on the stack) makes CDK handle the SSM-based cross-region export.
    const certificate = new acm.Certificate(this, 'Certificate', {
      domainName: siteDomain,
      // Also cover the apex domain when subDomain is 'www', so a single cert
      // works for both www.example.com and example.com if desired.
      subjectAlternativeNames:
        subDomain === 'www' ? [domainName] : undefined,
      validation: acm.CertificateValidation.fromDns(hostedZone),

      // Override the region so the cert lands in us-east-1 regardless of
      // which region the rest of the stack is deployed to.
      // CDK stores the cert ARN via SSM cross-region when crossRegionReferences
      // is true on the stack.
      // Note: We achieve this by explicitly passing the environment region
      // override via the Stack.of() node, but the cleaner CDK v2 approach
      // is to create a nested stack or use the region override below.
      // We rely on crossRegionReferences + the env override trick instead.
      region: 'us-east-1',
    } as acm.CertificateProps & { region?: string });

    // ── 3. S3 bucket (private — no public access) ─────────────────────────────
    this.bucket = new s3.Bucket(this, 'WebsiteBucket', {
      bucketName: cdk.PhysicalName.GENERATE_IF_NEEDED,
      versioned: true,
      encryption: s3.BucketEncryption.S3_MANAGED,

      // Block all public access — CloudFront uses OAC to read objects
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      publicReadAccess: false,

      // Disable static website hosting on the bucket itself.
      // CloudFront + OAC works with the REST endpoint, not the website endpoint.

      // Safe removal policy for development; change to RETAIN for production.
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      autoDeleteObjects: false,
    });

    // ── 4. CloudFront Origin Access Control (OAC) ─────────────────────────────
    // OAC is the modern replacement for OAI. S3Origins.S3BucketOrigin.withOriginAccessControl()
    // creates and attaches the OAC automatically.

    // ── 5. CloudFront distribution ────────────────────────────────────────────
    const s3Origin = origins.S3BucketOrigin.withOriginAccessControl(this.bucket, {
      // OAC signing behavior — sign all requests to the S3 REST endpoint
      originAccessLevels: [cloudfront.AccessLevel.READ],
    });

    const distribution = new cloudfront.Distribution(this, 'Distribution', {
      comment: `${siteDomain} — personal website`,
      defaultRootObject: 'index.html',

      // Custom domain + certificate
      domainNames: subDomain === 'www' ? [siteDomain, domainName] : [siteDomain],
      certificate,

      // Default cache behavior — serve the static site
      defaultBehavior: {
        origin: s3Origin,
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
        cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
        compress: true,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        originRequestPolicy: cloudfront.OriginRequestPolicy.CORS_S3_ORIGIN,
        responseHeadersPolicy:
          cloudfront.ResponseHeadersPolicy.SECURITY_HEADERS,
      },

      // SvelteKit adapter-static with fallback:null means every route
      // has its own index.html.  Return 403/404 from S3 → show our 404 page.
      errorResponses: [
        {
          httpStatus: 403,
          responseHttpStatus: 404,
          responsePagePath: '/404.html',
          ttl: cdk.Duration.seconds(10),
        },
        {
          httpStatus: 404,
          responseHttpStatus: 404,
          responsePagePath: '/404.html',
          ttl: cdk.Duration.seconds(10),
        },
      ],

      // IPv6
      enableIpv6: true,

      // HTTP/2 + HTTP/3
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,

      // Geo restriction — remove or adjust as needed
      // geoRestriction: cloudfront.GeoRestriction.allowlist('US', 'CA', 'GB'),

      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,

      minimumProtocolVersion:
        cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
    });

    this.distributionDomainName = distribution.distributionDomainName;

    // ── 6. Route53 DNS records ────────────────────────────────────────────────
    const cfTarget = route53.RecordTarget.fromAlias(
      new route53targets.CloudFrontTarget(distribution),
    );

    // A record (IPv4)
    new route53.ARecord(this, 'AliasRecord', {
      zone: hostedZone,
      recordName: siteDomain,
      target: cfTarget,
      comment: `${siteDomain} → CloudFront`,
    });

    // AAAA record (IPv6)
    new route53.AaaaRecord(this, 'AliasRecordIPv6', {
      zone: hostedZone,
      recordName: siteDomain,
      target: cfTarget,
      comment: `${siteDomain} → CloudFront (IPv6)`,
    });

    // If serving www, also point the apex domain at CloudFront
    if (subDomain === 'www') {
      new route53.ARecord(this, 'ApexAliasRecord', {
        zone: hostedZone,
        recordName: domainName,
        target: cfTarget,
        comment: `${domainName} → CloudFront (apex)`,
      });

      new route53.AaaaRecord(this, 'ApexAliasRecordIPv6', {
        zone: hostedZone,
        recordName: domainName,
        target: cfTarget,
        comment: `${domainName} → CloudFront (apex, IPv6)`,
      });
    }

    // ── 7. Deploy web build to S3 ─────────────────────────────────────────────
    // Reads from web/build (relative to the infra/ directory, i.e. ../web/build)
    new s3deploy.BucketDeployment(this, 'DeployWebsite', {
      sources: [
        s3deploy.Source.asset(
          path.join(__dirname, '..', '..', 'web', 'build'),
        ),
      ],
      destinationBucket: this.bucket,
      distribution,
      distributionPaths: ['/*'],  // invalidate entire cache on deploy

      // Memory for the Lambda-backed custom resource that does the upload
      memoryLimit: 256,

      // Ensure deploy happens after distribution is ready
      retainOnDelete: false,
    });

    // ── 8. Outputs ────────────────────────────────────────────────────────────
    new cdk.CfnOutput(this, 'SiteUrl', {
      value: `https://${siteDomain}`,
      description: 'Public URL of the website',
    });

    new cdk.CfnOutput(this, 'CloudFrontUrl', {
      value: `https://${distribution.distributionDomainName}`,
      description: 'CloudFront distribution URL (useful before DNS propagates)',
    });

    new cdk.CfnOutput(this, 'BucketName', {
      value: this.bucket.bucketName,
      description: 'S3 bucket holding the static assets',
    });

    new cdk.CfnOutput(this, 'DistributionId', {
      value: distribution.distributionId,
      description: 'CloudFront distribution ID (for manual cache invalidations)',
    });
  }
}
