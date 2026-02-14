const CONFIG = {
    cognito: {
        userPoolId: 'YOUR_USER_POOL_ID',
        clientId: 'YOUR_CLIENT_ID',
        region: 'us-east-1'
    },
    api: {
        endpoints: {
            products: '/products',
            orders: '/orders'
        }
    },
    stripe: {
        publishableKey: 'YOUR_STRIPE_PUBLISHABLE_KEY'
    }
};