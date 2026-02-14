output "api_gateway_url" {
  description = "URL of the API Gateway"
  value       = "${aws_api_gateway_deployment.bean_byte_deployment.invoke_url}"
}

output "products_table_name" {
  description = "Name of the Products DynamoDB table"
  value       = aws_dynamodb_table.products.name
}

output "orders_table_name" {
  description = "Name of the Orders DynamoDB table"
  value       = aws_dynamodb_table.orders.name
}

output "website_url" {
  description = "URL of the existing S3 website"
  value       = "http://beanbyte-cafe-frontend-group1-project.s3-website-us-east-1.amazonaws.com"
}

output "s3_bucket_name" {
  description = "Name of the existing S3 bucket for frontend"
  value       = data.aws_s3_bucket.frontend.bucket
}
