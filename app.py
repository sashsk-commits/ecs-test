import boto3
from flask import Flask, jsonify
import os
import requests
import json

app = Flask(__name__)

def get_container_credentials():
    """Fetch AWS credentials using container credentials endpoint"""
    relative_uri = os.environ.get('AWS_CONTAINER_CREDENTIALS_RELATIVE_URI')
    if not relative_uri:
        print("AWS_CONTAINER_CREDENTIALS_RELATIVE_URI not found")
        return None
    
    credentials_url = f"http://169.254.170.2{relative_uri}"
    response = requests.get(credentials_url)
    return response.json() if response.status_code == 200 else None

def list_s3_buckets_on_startup():
    """List S3 buckets using container credentials at startup"""
    print("=== Container Startup - Fetching AWS Credentials ===")
    
    creds = get_container_credentials()
    if creds:
        print(f"Credentials fetched successfully. Expiration: {creds.get('Expiration')}")
        
        s3 = boto3.client(
            's3',
            aws_access_key_id=creds['AccessKeyId'],
            aws_secret_access_key=creds['SecretAccessKey'],
            aws_session_token=creds['Token']
        )
        
        try:
            buckets = s3.list_buckets()
            bucket_list = buckets['Buckets'][:10]
            print(f"=== S3 Buckets (showing first 10 of {len(buckets['Buckets'])}) ===")
            for bucket in bucket_list:
                print(f"- {bucket['Name']}")
        except Exception as e:
            print(f"Error listing S3 buckets: {e}")
    else:
        print("Failed to fetch container credentials")

# List S3 buckets at startup
list_s3_buckets_on_startup()

@app.route('/')
def hello():
    return jsonify({
        "message": "Hello World from ECS!",
        "task_arn": os.environ.get('ECS_TASK_ARN', 'Not available'),
        "aws_region": os.environ.get('AWS_DEFAULT_REGION', 'Not set')
    })

@app.route('/s3-test')
def s3_test():
    try:
        s3 = boto3.client('s3')
        buckets = s3.list_buckets()
        return jsonify({
            "status": "success",
            "message": "Successfully accessed S3 using ECS task role",
            "bucket_count": len(buckets['Buckets'])
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

@app.route('/container-credentials')
def container_credentials():
    creds = get_container_credentials()
    if not creds:
        return jsonify({"status": "error", "message": "Failed to fetch credentials"}), 500
    
    s3 = boto3.client(
        's3',
        aws_access_key_id=creds['AccessKeyId'],
        aws_secret_access_key=creds['SecretAccessKey'],
        aws_session_token=creds['Token']
    )
    
    try:
        buckets = s3.list_buckets()
        return jsonify({
            "status": "success",
            "credentials_expiration": creds.get('Expiration'),
            "buckets": [bucket['Name'] for bucket in buckets['Buckets'][:10]]
        })
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=80)
