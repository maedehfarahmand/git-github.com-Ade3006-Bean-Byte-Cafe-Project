import json
import boto3
from decimal import Decimal

def seed_products(table_name, region='us-east-1'):
    dynamodb = boto3.resource('dynamodb', region_name=region)
    table = dynamodb.Table(table_name)
    
    products = [
        {
            'productId': 'prod-001',
            'name': 'Espresso',
            'description': 'Rich and bold Italian espresso shot',
            'price': Decimal('3.50'),
            'category': 'Coffee',
            'image': 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400',
            'available': True
        },
        {
            'productId': 'prod-002',
            'name': 'Cappuccino',
            'description': 'Perfect blend of espresso, steamed milk, and foam',
            'price': Decimal('4.50'),
            'category': 'Coffee',
            'image': 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400',
            'available': True
        },
        {
            'productId': 'prod-003',
            'name': 'Croissant',
            'description': 'Freshly baked buttery French croissant',
            'price': Decimal('3.00'),
            'category': 'Pastry',
            'image': 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400',
            'available': True
        }
    ]
    
    for product in products:
        table.put_item(Item=product)
        print(f"Added product: {product['name']}")
    
    print(f"\nSuccessfully seeded {len(products)} products!")

if __name__ == '__main__':
    import sys
    
    if len(sys.argv) < 2:
        print("Usage: python seed_products.py <table_name> [region]")
        sys.exit(1)
    
    table_name = sys.argv[1]
    region = sys.argv[2] if len(sys.argv) > 2 else 'us-east-1'
    
    seed_products(table_name, region)
