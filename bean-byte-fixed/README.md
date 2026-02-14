# Bean Byte Café - AWS E-commerce Application

A full-stack e-commerce café application built with AWS services and Terraform, featuring a multi-page frontend with separate HTML, CSS, and JavaScript files hosted on S3, API Gateway, Lambda functions, and DynamoDB.

> **Note:** This project is configured to use the **LabRole** IAM role and the existing **beanbyte-cafe-frontend-group1-project** S3 bucket. It's designed for AWS Academy and AWS Learner Lab environments.

## Team Members

This website was developed as a group cloud computing project by:
- **Adegboyega Aromolaran**
- **Maedeh Farahmand Dehghanpour**
- **Baran Heidari**

## Architecture Overview

This implementation includes:
- **Frontend**: Multi-page HTML/CSS/JavaScript application with separate organized folders
- **API Gateway**: REST API endpoints for products and orders
- **Lambda Functions**: Serverless compute for business logic
- **DynamoDB**: NoSQL database for products and orders
- **IAM**: Uses existing LabRole for Lambda execution
- **S3**: Uses existing beanbyte-cafe-frontend-group1-project bucket for static website hosting

## Prerequisites

- AWS Account with AWS Academy/Learner Lab access
- AWS CLI configured with credentials
- Terraform installed (version 1.0+)
- Python 3.11+ (for Lambda functions)
- Cloud9 environment (or local development environment)
- **LabRole IAM role** (automatically available in AWS Academy/Learner Lab environments)
- **beanbyte-cafe-frontend-group1-project S3 bucket** (existing bucket)

## Project Structure

```
bean-byte-cafe/
├── frontend/
│   ├── index.html           # Home page
│   ├── products.html        # Products listing page
│   ├── cart.html            # Shopping cart page
│   ├── css/
│   │   └── styles.css       # Main stylesheet
│   └── js/
│       ├── main.js          # Core functionality & cart management
│       ├── products.js      # Products page logic
│       └── cart.js          # Cart page logic
├── terraform/
│   ├── main.tf              # Main Terraform configuration
│   ├── variables.tf         # Terraform variables
│   ├── outputs.tf           # Terraform outputs
│   ├── get_products.py      # Lambda function to fetch products
│   ├── create_order.py      # Lambda function to create orders
│   └── seed_products.py     # Script to seed initial products
└── deploy.sh                # Automated deployment script
```

## Quick Start (Automated Deployment)

1. **Navigate to the project directory:**
   ```bash
   cd bean-byte-cafe
   ```

2. **Run the deployment script:**
   
   create beanbyte-cafe-frontend-group1-project and set public access and website hosting
add this policy to s3 bucket
   {
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::beanbyte-cafe-frontend-group1-project/*"
        }
    ]
}
   ??enable cors for api gateway
   install terraform 
   in main.js replace api_url with "YOUR_API_GATEWAY_URL_HERE"
   ```bash
   pip3 install boto3
   chmod +x deploy.sh
   ./deploy.sh
   ```

   This script will:
   - Package Lambda functions
   - Initialize and apply Terraform
   - Create API Gateway and DynamoDB tables
   - Seed the products database
   - Update frontend with API URL
   - Deploy all frontend files to the existing S3 bucket

3. **Access your application:**
   ```
   http://beanbyte-cafe-frontend-group1-project.s3-website-us-east-1.amazonaws.com
   ```

## Manual Deployment Steps

If you prefer to deploy manually:

### Step 1: Deploy Infrastructure

```bash
cd terraform

# Package Lambda functions
zip lambda_functions.zip get_products.py create_order.py

# Initialize Terraform
terraform init

# Review the plan
terraform plan

# Apply the configuration
terraform apply
```

### Step 2: Seed Products Data

```bash
# Get the products table name from Terraform output
PRODUCTS_TABLE=$(terraform output -raw products_table_name)

# Run the seed script
python3 seed_products.py $PRODUCTS_TABLE
```

### Step 3: Deploy Frontend

```bash
# Get deployment information
API_URL=$(terraform output -raw api_gateway_url)
S3_BUCKET=$(terraform output -raw s3_bucket_name)

# Update the frontend with your API URL
cd ../frontend
sed -i "s|YOUR_API_GATEWAY_URL_HERE|$API_URL|g" js/main.js

# Upload all files to S3
aws s3 cp index.html s3://$S3_BUCKET/index.html --content-type "text/html"
aws s3 cp products.html s3://$S3_BUCKET/products.html --content-type "text/html"
aws s3 cp cart.html s3://$S3_BUCKET/cart.html --content-type "text/html"
aws s3 cp css/styles.css s3://$S3_BUCKET/css/styles.css --content-type "text/css"
aws s3 cp js/main.js s3://$S3_BUCKET/js/main.js --content-type "application/javascript"
aws s3 cp js/products.js s3://$S3_BUCKET/js/products.js --content-type "application/javascript"
aws s3 cp js/cart.js s3://$S3_BUCKET/js/cart.js --content-type "application/javascript"
```

## Application Features

### Home Page (index.html)
- Welcome section with hero banner
- About Us section with team information
- Navigation to Products page

### Products Page (products.html)
- Displays 3 café products (Espresso, Cappuccino, Croissant)
- Each product shows name, description, price, and image
- Interactive quantity controls (+ / -)
- Real-time cart count in navigation
- Add to cart functionality

### Cart Page (cart.html)
- View all items in shopping cart
- Remove items from cart
- Real-time total calculation
- Customer information form (name and email)
- Place order functionality
- Order confirmation modal

### JavaScript Architecture
- **main.js**: Core cart management, API configuration, localStorage persistence
- **products.js**: Product loading, display, and quantity management
- **cart.js**: Cart rendering, checkout process, order placement

## API Endpoints

### GET /products
Returns all available products from the database.

**Response:**
```json
{
  "success": true,
  "products": [
    {
      "productId": "prod-001",
      "name": "Espresso",
      "description": "Rich and bold Italian espresso shot",
      "price": 3.50,
      "category": "Coffee",
      "image": "...",
      "available": true
    }
  ]
}
```

### POST /orders
Creates a new order.

**Request:**
```json
{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "items": [
    {
      "productId": "prod-001",
      "quantity": 2
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "order": {
    "orderId": "123e4567-e89b-12d3-a456-426614174000",
    "timestamp": 1707667200,
    "customerName": "John Doe",
    "customerEmail": "john@example.com",
    "items": [...],
    "total": 7.00,
    "status": "pending"
  }
}
```

## Database Schema

### Products Table (bean-byte-products)
- **Primary Key**: productId (String)
- **Attributes**:
  - name (String)
  - description (String)
  - price (Number)
  - category (String)
  - image (String)
  - available (Boolean)

### Orders Table (bean-byte-orders)
- **Primary Key**: orderId (String)
- **GSI**: timestamp-index on timestamp
- **Attributes**:
  - timestamp (Number)
  - customerName (String)
  - customerEmail (String)
  - items (List)
  - total (Number)
  - status (String)
  - createdAt (String)

## Costs

This application uses AWS resources that may incur minimal costs:
- **DynamoDB**: Pay-per-request pricing (nearly free for low usage)
- **Lambda**: First 1M requests free per month
- **API Gateway**: First 1M requests free for 12 months
- **S3**: Minimal storage costs for static website

Estimated cost for development/testing: < $0.50/month

## Cleanup

To destroy all created resources and avoid ongoing costs:

```bash
cd terraform
terraform destroy
```

Type `yes` when prompted to confirm deletion.

**Note:** This will NOT delete the S3 bucket (beanbyte-cafe-frontend-group1-project) as it's managed externally.

## Troubleshooting

### API Gateway returns 403 or CORS errors
- Check that CORS is properly configured in API Gateway
- Verify Lambda permissions are set correctly
- Check browser console for specific error messages

### Products not loading
- Verify the products table is seeded: `aws dynamodb scan --table-name bean-byte-products`
- Check Lambda function logs: `aws logs tail /aws/lambda/bean-byte-get-products --follow`
- Ensure API URL is correctly set in `js/main.js`

### Orders not being created
- Check Lambda function logs: `aws logs tail /aws/lambda/bean-byte-create-order --follow`
- Verify DynamoDB tables exist and Lambda has proper permissions
- Check request payload format matches expected schema

### Frontend files not accessible
- Verify files are uploaded to correct paths in S3
- Check that bucket has website hosting enabled
- Ensure correct content-type headers are set

### Cart not persisting
- Check browser localStorage (Developer Tools > Application > Local Storage)
- Ensure JavaScript is enabled in browser
- Clear browser cache and try again

## Future Enhancements

Potential improvements for this project:
- Add Amazon Cognito for user authentication
- Implement AWS SES for email notifications
- Add payment processing with Stripe
- Use CloudFront for CDN and HTTPS
- Add order history and tracking
- Implement inventory management
- Add admin dashboard for managing products and orders
- Set up CloudWatch alarms and monitoring
- Add product search and filtering
- Implement user reviews and ratings

## License

This project is provided as-is for educational purposes.

## Support

For issues or questions:
- Check AWS Lambda logs in CloudWatch
- Review API Gateway execution logs
- Inspect browser developer console for frontend errors
- Verify DynamoDB tables contain expected data
