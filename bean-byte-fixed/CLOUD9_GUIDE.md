# Quick Cloud9 Deployment Guide

## Prerequisites Check

Before starting, ensure you have:
1. AWS Cloud9 environment running (in AWS Academy/Learner Lab)
2. LabRole with sufficient permissions (automatically available in AWS Academy)
3. Python 3 installed (should be default in Cloud9)
4. Existing S3 bucket: **beanbyte-cafe-frontend-group1-project**

## Step-by-Step Deployment

### 1. Upload Project Files to Cloud9

Upload or clone the `bean-byte-cafe` folder to your Cloud9 environment.

### 2. Open Terminal in Cloud9

Navigate to the project directory:
```bash
cd bean-byte-cafe
```

### 3. Verify AWS CLI Configuration

```bash
aws sts get-caller-identity
```

This should display your AWS account information.

### 4. Check S3 Bucket Exists

```bash
aws s3 ls | grep beanbyte-cafe-frontend-group1-project
```

You should see the bucket listed.

### 5. Run the Deployment Script

```bash
chmod +x deploy.sh
./deploy.sh
```

The script will:
- Package Lambda functions ✅
- Deploy DynamoDB tables ✅
- Create API Gateway ✅
- Seed product data ✅
- Update frontend with API URL ✅
- Upload all files to S3 ✅

### 6. Access Your Application

Open this URL in your browser:
```
http://beanbyte-cafe-frontend-group1-project.s3-website-us-east-1.amazonaws.com
```

## Manual Commands (If Automated Script Fails)

If the automated script encounters issues, run these commands manually:

```bash
# Navigate to terraform directory
cd terraform

# Package Lambda functions
zip lambda_functions.zip get_products.py create_order.py

# Initialize Terraform
terraform init

# Apply Terraform configuration
terraform apply -auto-approve

# Get outputs
API_URL=$(terraform output -raw api_gateway_url)
PRODUCTS_TABLE=$(terraform output -raw products_table_name)
S3_BUCKET=$(terraform output -raw s3_bucket_name)

# Seed products
python3 seed_products.py $PRODUCTS_TABLE us-east-1

# Update and deploy frontend
cd ../frontend

# Update API URL in main.js
sed "s|YOUR_API_GATEWAY_URL_HERE|$API_URL|g" js/main.js > js/main_updated.js
mv js/main_updated.js js/main.js

# Upload HTML files
aws s3 cp index.html s3://$S3_BUCKET/index.html --content-type "text/html"
aws s3 cp products.html s3://$S3_BUCKET/products.html --content-type "text/html"
aws s3 cp cart.html s3://$S3_BUCKET/cart.html --content-type "text/html"

# Upload CSS files
aws s3 cp css/styles.css s3://$S3_BUCKET/css/styles.css --content-type "text/css"

# Upload JS files
aws s3 cp js/main.js s3://$S3_BUCKET/js/main.js --content-type "application/javascript"
aws s3 cp js/products.js s3://$S3_BUCKET/js/products.js --content-type "application/javascript"
aws s3 cp js/cart.js s3://$S3_BUCKET/js/cart.js --content-type "application/javascript"

# Display website URL
echo "Website: http://beanbyte-cafe-frontend-group1-project.s3-website-us-east-1.amazonaws.com"
```

## Testing the Application

### 1. Home Page
- Open: `http://beanbyte-cafe-frontend-group1-project.s3-website-us-east-1.amazonaws.com`
- Should see welcome message and team information
- Click "Browse Products" button

### 2. Products Page
- Should see 3 products (Espresso, Cappuccino, Croissant)
- Use + buttons to add items to cart
- Cart count in navigation should update

### 3. Cart Page
- Click "Cart" in navigation
- Review your selected items
- Fill in name and email
- Click "Place Order"
- Should see success confirmation

## Verify Backend

### Check DynamoDB Tables
```bash
# List products
aws dynamodb scan --table-name bean-byte-products

# List orders (after placing one)
aws dynamodb scan --table-name bean-byte-orders
```

### Check API Gateway
```bash
# Test products endpoint (replace with your API URL)
curl https://YOUR_API_ID.execute-api.us-east-1.amazonaws.com/prod/products
```

### View Lambda Logs
```bash
# Get products function logs
aws logs tail /aws/lambda/bean-byte-get-products --follow

# Create order function logs  
aws logs tail /aws/lambda/bean-byte-create-order --follow
```

### Check S3 Files
```bash
# List all files in S3 bucket
aws s3 ls s3://beanbyte-cafe-frontend-group1-project --recursive
```

## Common Issues and Solutions

### Issue: "command not found: terraform"
**Solution:** Install Terraform in Cloud9:
```bash
wget https://releases.hashicorp.com/terraform/1.6.0/terraform_1.6.0_linux_amd64.zip
unzip terraform_1.6.0_linux_amd64.zip
sudo mv terraform /usr/local/bin/
terraform --version
```

### Issue: "Access Denied" errors
**Solution:** This project is designed for AWS Academy/Learner Lab environments that have LabRole configured. LabRole should have permissions for:
- DynamoDB: Full access
- Lambda: Full access  
- API Gateway: Full access
- S3: Full access

If you're not in an AWS Academy environment, you may need to modify the Terraform configuration to use a different IAM role.

### Issue: Products not showing on website
**Solution:** 
1. Check if products were seeded: `aws dynamodb scan --table-name bean-byte-products`
2. If empty, run: `python3 terraform/seed_products.py bean-byte-products`
3. Check browser console (F12) for JavaScript errors
4. Verify API URL in `js/main.js` is correct

### Issue: CORS errors in browser console
**Solution:** 
```bash
cd terraform
terraform apply -refresh-only
```

This will refresh the API Gateway deployment with CORS headers.

### Issue: 404 errors when accessing pages
**Solution:**
Ensure all HTML files are uploaded:
```bash
aws s3 ls s3://beanbyte-cafe-frontend-group1-project/
```

Should see:
- index.html
- products.html
- cart.html
- css/styles.css
- js/main.js
- js/products.js
- js/cart.js

### Issue: Cart not persisting between pages
**Solution:**
- Clear browser cache and localStorage
- Check browser console for JavaScript errors
- Ensure all JS files are loaded correctly

## Project File Structure

After deployment, your S3 bucket should have:
```
beanbyte-cafe-frontend-group1-project/
├── index.html
├── products.html
├── cart.html
├── css/
│   └── styles.css
└── js/
    ├── main.js
    ├── products.js
    └── cart.js
```

## Clean Up Resources

When you're done testing:
```bash
cd terraform
terraform destroy
```

Type `yes` to confirm.

**Note:** This will NOT delete the S3 bucket or its contents, only the DynamoDB tables, Lambda functions, and API Gateway.

## Cost Estimate

Running this application:
- **Active use (testing)**: ~$0.01/day
- **Idle**: Nearly free (DynamoDB on-demand has no base cost)
- **Remember to destroy resources when done!**

## Additional Resources

- **Terraform AWS Provider**: https://registry.terraform.io/providers/hashicorp/aws/latest/docs
- **AWS Lambda Python**: https://docs.aws.amazon.com/lambda/latest/dg/lambda-python.html
- **DynamoDB**: https://docs.aws.amazon.com/dynamodb/
- **API Gateway**: https://docs.aws.amazon.com/apigateway/

## Getting Help

If you encounter issues:
1. Check CloudWatch logs for Lambda functions
2. Review browser console for frontend errors
3. Verify all files are uploaded to S3
4. Check DynamoDB tables contain data
5. Ensure API URL is correctly configured in frontend
