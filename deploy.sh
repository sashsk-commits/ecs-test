#!/bin/bash

echo "Installing dependencies..."
npm install

echo "Building CDK app..."
npm run build

echo "Bootstrapping CDK (if needed)..."
npx cdk bootstrap

echo "Deploying stack..."
npx cdk deploy --require-approval never

echo "Deployment complete!"
echo "To test the application:"
echo "1. Go to ECS console and find your service"
echo "2. Get the public IP of the running task"
echo "3. Test endpoints:"
echo "   - http://<public-ip>/ (Hello World)"
echo "   - http://<public-ip>/s3-test (S3 access test)"
