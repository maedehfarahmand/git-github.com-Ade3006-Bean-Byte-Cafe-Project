#!/bin/bash

set -e

echo "🚀 Bean Byte Café Deployment Script"
echo "======================================"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Change to terraform directory
cd terraform

# Step 1: Package Lambda functions
echo -e "\n${BLUE}Step 1: Packaging Lambda functions...${NC}"
zip -q lambda_functions.zip get_products.py create_order.py
echo -e "${GREEN}✓ Lambda functions packaged${NC}"

# Step 2: Initialize Terraform
echo -e "\n${BLUE}Step 2: Initializing Terraform...${NC}"
terraform init
echo -e "${GREEN}✓ Terraform initialized${NC}"

# Step 3: Plan infrastructure
echo -e "\n${BLUE}Step 3: Planning infrastructure...${NC}"
terraform plan -out=tfplan
echo -e "${GREEN}✓ Infrastructure planned${NC}"

# Step 4: Apply infrastructure
echo -e "\n${BLUE}Step 4: Deploying infrastructure...${NC}"
terraform apply tfplan
echo -e "${GREEN}✓ Infrastructure deployed${NC}"

# Step 5: Get outputs
echo -e "\n${BLUE}Step 5: Retrieving deployment information...${NC}"
API_URL=$(terraform output -raw api_gateway_url)
PRODUCTS_TABLE=$(terraform output -raw products_table_name)
S3_BUCKET=$(terraform output -raw s3_bucket_name)
WEBSITE_URL=$(terraform output -raw website_url)

echo -e "${GREEN}✓ Deployment information retrieved${NC}"

# Step 6: Seed products
echo -e "\n${BLUE}Step 6: Seeding products data...${NC}"
python3 seed_products.py "$PRODUCTS_TABLE"
echo -e "${GREEN}✓ Products seeded${NC}"

# Step 7: Update frontend with API URL
echo -e "\n${BLUE}Step 7: Updating frontend with API URL...${NC}"
cd ../frontend

# Update main.js with the real API URL (matches placeholder YOUR_API_GATEWAY_URL_HERE in main.js)
sed -i "s|YOUR_API_GATEWAY_URL_HERE|$API_URL|g" js/main.js

echo -e "${GREEN}✓ Frontend updated${NC}"

# Step 8: Deploy frontend to S3
echo -e "\n${BLUE}Step 8: Deploying frontend to S3...${NC}"

# Upload HTML files
aws s3 cp index.html      s3://$S3_BUCKET/index.html      --content-type "text/html"
aws s3 cp products.html   s3://$S3_BUCKET/products.html   --content-type "text/html"
aws s3 cp cart.html       s3://$S3_BUCKET/cart.html       --content-type "text/html"
aws s3 cp login.html      s3://$S3_BUCKET/login.html      --content-type "text/html"
aws s3 cp checkout.html   s3://$S3_BUCKET/checkout.html   --content-type "text/html"

# Upload CSS files
aws s3 cp css/styles.css      s3://$S3_BUCKET/css/styles.css      --content-type "text/css"
aws s3 cp css/main.css        s3://$S3_BUCKET/css/main.css        --content-type "text/css"
aws s3 cp css/navigation.css  s3://$S3_BUCKET/css/navigation.css  --content-type "text/css"
aws s3 cp css/products.css    s3://$S3_BUCKET/css/products.css    --content-type "text/css"

# Upload JS files
aws s3 cp js/config.js    s3://$S3_BUCKET/js/config.js    --content-type "application/javascript"
aws s3 cp js/main.js      s3://$S3_BUCKET/js/main.js      --content-type "application/javascript"
aws s3 cp js/auth.js      s3://$S3_BUCKET/js/auth.js      --content-type "application/javascript"
aws s3 cp js/products.js  s3://$S3_BUCKET/js/products.js  --content-type "application/javascript"
aws s3 cp js/cart.js      s3://$S3_BUCKET/js/cart.js      --content-type "application/javascript"
aws s3 cp js/checkout.js  s3://$S3_BUCKET/js/checkout.js  --content-type "application/javascript"

echo -e "${GREEN}✓ Frontend deployed${NC}"

# Step 9: Display results
echo -e "\n${GREEN}======================================"
echo "🎉 Deployment Complete!"
echo "======================================${NC}"
echo -e "\n${BLUE}Access your application at:${NC}"
echo -e "${GREEN}$WEBSITE_URL${NC}"
echo -e "\n${BLUE}API Gateway URL:${NC}"
echo -e "${GREEN}$API_URL${NC}"
echo -e "\n${BLUE}Products Table:${NC} $PRODUCTS_TABLE"
echo -e "\n${BLUE}S3 Bucket:${NC} $S3_BUCKET"
echo -e "\n${BLUE}Next steps:${NC}"
echo "1. Open the website URL in your browser"
echo "2. Navigate to Products page"
echo "3. Add items to cart"
echo "4. Go to Cart and place an order"
echo ""
