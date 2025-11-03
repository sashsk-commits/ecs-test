import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as elbv2 from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as logs from 'aws-cdk-lib/aws-logs';
import { Platform } from 'aws-cdk-lib/aws-ecr-assets';
import { Construct } from 'constructs';

export class EcsHelloWorldStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // VPC
    const vpc = new ec2.Vpc(this, 'HelloWorldVpc', {
      maxAzs: 2,
      natGateways: 1
    });

    // ECS Cluster
    const cluster = new ecs.Cluster(this, 'HelloWorldCluster', {
      vpc,
      containerInsights: true
    });

    // Task Role with S3 permissions
    const taskRole = new iam.Role(this, 'TaskRole', {
      assumedBy: new iam.ServicePrincipal('ecs-tasks.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonS3ReadOnlyAccess')
      ]
    });

    // Task Definition
    const taskDefinition = new ecs.FargateTaskDefinition(this, 'TaskDef', {
      memoryLimitMiB: 512,
      cpu: 256,
      taskRole
    });

    // Container
    const container = taskDefinition.addContainer('HelloWorldContainer', {
      image: ecs.ContainerImage.fromAsset('.', {
        platform: Platform.LINUX_AMD64
      }),
      logging: ecs.LogDrivers.awsLogs({
        streamPrefix: 'hello-world',
        logGroup: new logs.LogGroup(this, 'LogGroup', {
          retention: logs.RetentionDays.ONE_WEEK
        })
      }),
      environment: {
        AWS_DEFAULT_REGION: this.region
      }
    });

    container.addPortMappings({
      containerPort: 80,
      protocol: ecs.Protocol.TCP
    });

    // Application Load Balancer
    const lb = new elbv2.ApplicationLoadBalancer(this, 'LoadBalancer', {
      vpc,
      internetFacing: true
    });

    // ECS Service
    const service = new ecs.FargateService(this, 'Service', {
      cluster,
      taskDefinition,
      desiredCount: 1
    });

    // Listener
    const listener = lb.addListener('Listener', {
      port: 80
    });

    // Target Group
    listener.addTargets('ServiceTarget', {
      port: 80,
      targets: [service]
    });

    // Output the load balancer URL
    new cdk.CfnOutput(this, 'LoadBalancerUrl', {
      value: `http://${lb.loadBalancerDnsName}`,
      description: 'Load Balancer URL'
    });
  }
}
