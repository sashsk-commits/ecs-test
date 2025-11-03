# ECS Container Credentials Demo

Flask app demonstrating AWS container credentials retrieval in ECS using `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI`.

## Features

- Fetches AWS credentials from ECS task metadata endpoint at startup
- Lists first 10 S3 buckets in container logs on startup
- HTTP endpoint to retrieve credentials and S3 buckets via load balancer

## Endpoints

- `/` - Hello world with task info
- `/s3-test` - Test S3 access using default boto3 credentials
- `/container-credentials` - Fetch credentials via container endpoint and list S3 buckets

## Deploy

```bash
./deploy.sh
```

## Container Behavior

On startup, the container will:
1. Fetch credentials using `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI`
2. List first 10 S3 buckets in console logs
3. Start Flask web server

## Requirements

- ECS task role with S3 permissions
- Application Load Balancer configured
- Container credentials enabled in ECS task definition