import json
import boto3
import os
import uuid
from datetime import datetime
from decimal import Decimal

dynamodb = boto3.resource('dynamodb')
orders_table_name = os.environ['ORDERS_TABLE']
products_table_name = os.environ['PRODUCTS_TABLE']
orders_table = dynamodb.Table(orders_table_name)
products_table = dynamodb.Table(products_table_name)

def handler(event, context):
    try:
        body = json.loads(event['body'])
        
        customer_name = body.get('customerName')
        customer_email = body.get('customerEmail')
        items = body.get('items', [])
        
        if not customer_name or not customer_email or not items:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'success': False,
                    'error': 'Missing required fields'
                })
            }
        
        # Calculate total
        total = Decimal('0')
        order_items = []
        
        for item in items:
            product_id = item.get('productId')
            quantity = item.get('quantity', 1)
            
            # Get product details
            response = products_table.get_item(Key={'productId': product_id})
            if 'Item' not in response:
                return {
                    'statusCode': 404,
                    'headers': {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    },
                    'body': json.dumps({
                        'success': False,
                        'error': f'Product {product_id} not found'
                    })
                }
            
            product = response['Item']
            item_total = Decimal(str(product['price'])) * Decimal(str(quantity))
            total += item_total
            
            order_items.append({
                'productId': product_id,
                'name': product['name'],
                'price': Decimal(str(product['price'])),
                'quantity': quantity,
                'subtotal': item_total
            })
        
        # Create order
        order_id = str(uuid.uuid4())
        timestamp = int(datetime.now().timestamp())
        
        order = {
            'orderId': order_id,
            'timestamp': timestamp,
            'customerName': customer_name,
            'customerEmail': customer_email,
            'items': order_items,
            'total': total,
            'status': 'pending',
            'createdAt': datetime.now().isoformat()
        }
        
        orders_table.put_item(Item=order)
        
        # Convert Decimal to float for JSON serialization
        def decimal_to_float(obj):
            if isinstance(obj, Decimal):
                return float(obj)
            raise TypeError
        
        return {
            'statusCode': 201,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            'body': json.dumps({
                'success': True,
                'order': order
            }, default=decimal_to_float)
        }
    except Exception as e:
        print(f"Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({
                'success': False,
                'error': str(e)
            })
        }
