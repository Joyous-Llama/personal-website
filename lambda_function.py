import json
import boto3
import urllib3
import os

# Initialize the SES client
ses = boto3.client('ses', region_name='us-east-1')

# Initialize HTTP client for reCAPTCHA verification
http = urllib3.PoolManager()

def lambda_handler(event, context):
    # Parse the incoming event, which contains the form data
    try:
        body = json.loads(event['body'])
        name = body['name']
        email = body['email']
        message = body['message']
        recaptcha_token = body.get('recaptchaToken')
        
        # Ensure reCAPTCHA token is present
        if not recaptcha_token:
            return {
                'statusCode': 400,
                'body': json.dumps({'error': 'reCAPTCHA token missing'})
            }
    except KeyError:
        return {
            'statusCode': 400,
            'body': json.dumps({'error': 'Invalid input'})
        }

    # Verify reCAPTCHA token with Google's API
    secret_key = os.environ.get('RECAPTCHA_SECRET')  # Set in Lambda environment variables
    if not secret_key:
        return {
            'statusCode': 500,
            'body': json.dumps({'error': 'Server configuration error'})
        }
    
    # Google reCAPTCHA verification endpoint
    verify_url = 'https://www.google.com/recaptcha/api/siteverify'
    verify_data = {
        'secret': secret_key,
        'response': recaptcha_token
    }
    
    try:
        # Make POST request to verify the token
        response = http.request(
            'POST',
            verify_url,
            fields=verify_data
        )
        result = json.loads(response.data.decode('utf-8'))
        
        # Check if verification was successful and score is acceptable
        # reCAPTCHA v3 returns a score from 0.0 (bot) to 1.0 (human)
        # Adjust threshold as needed (0.5 is a reasonable default)
        if not result.get('success') or result.get('score', 0) < 0.5:
            print(f"reCAPTCHA verification failed: {result}")
            return {
                'statusCode': 403,
                'body': json.dumps({'error': 'reCAPTCHA verification failed'})
            }
        
        print(f"reCAPTCHA verification successful. Score: {result.get('score')}")
    except Exception as e:
        print(f"Error verifying reCAPTCHA: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({'error': 'reCAPTCHA verification error'})
        }

    # Prepare the email parameters
    # Note: Both email addresses must be verified in SES
    email_params = {
        'Source': 'noreply@yourdomain.com',  # Replace with your verified sender
        'Destination': {
            'ToAddresses': ['your-email@example.com'],  # Replace with your email
        },
        'Message': {
            'Subject': {
                'Data': 'New Contact Form Submission',
            },
            'Body': {
                'Text': {
                    'Data': f'Sender: {email}\n\nMessage:\n{message}',
                },
            },
        }
    }

    try:
        # Send the email using SES
        response = ses.send_email(**email_params)
        print("SES Response: ", json.dumps(response))

        return {
            'statusCode': 200,
            'body': json.dumps({'message': 'Message sent successfully!'})
        }
    except Exception as e:
        print("Error sending email: ", str(e))
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }
