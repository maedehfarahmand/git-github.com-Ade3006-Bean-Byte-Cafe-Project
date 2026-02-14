let stripe;
let cardElement;

function initializeStripe() {
    if (!CONFIG.stripe.publishableKey || CONFIG.stripe.publishableKey === 'YOUR_STRIPE_PUBLISHABLE_KEY') {
        console.warn('Stripe not configured - payment form disabled');
        const cardSection = document.getElementById('card-element');
        if (cardSection) {
            cardSection.innerHTML = '<p style="color:#888;">Payment processing not configured.</p>';
        }
        return;
    }

    stripe = Stripe(CONFIG.stripe.publishableKey);
    const elements = stripe.elements();
    
    cardElement = elements.create('card', {
        style: {
            base: {
                fontSize: '16px',
                color: '#32325d',
                '::placeholder': {
                    color: '#aab7c4'
                }
            }
        }
    });
    
    cardElement.mount('#card-element');
    
    cardElement.on('change', (event) => {
        const displayError = document.getElementById('card-errors');
        if (event.error) {
            displayError.textContent = event.error.message;
        } else {
            displayError.textContent = '';
        }
    });
}

function getCartFromStorage() {
    const currentUser = getCurrentUser();
    if (!currentUser) return [];
    const userCartKey = `beanByteCart_${currentUser}`;
    return JSON.parse(localStorage.getItem(userCartKey) || '[]');
}

function loadOrderSummary() {
    const cartItems = getCartFromStorage();
    const container = document.getElementById('order-items');
    
    if (cartItems.length === 0) {
        window.location.href = 'cart.html';
        return;
    }
    
    container.innerHTML = cartItems.map(item => `
        <div style="display: flex; justify-content: space-between; margin: 10px 0;">
            <span>${item.name} x${item.quantity}</span>
            <span>$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');
    
    const total = cartItems.reduce((sum, item) => 
        sum + (item.price * item.quantity), 0
    ) * 1.13;
    
    document.getElementById('order-total').textContent = total.toFixed(2);
}

async function placeOrder() {
    const fullName = document.getElementById('full-name').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const postalCode = document.getElementById('postal-code').value;
    const phone = document.getElementById('phone').value;
    
    if (!fullName || !address || !city || !postalCode || !phone) {
        alert('Please fill in all shipping information');
        return;
    }
    
    const cartItems = getCartFromStorage();
    if (cartItems.length === 0) {
        alert('Your cart is empty');
        window.location.href = 'cart.html';
        return;
    }

    const total = cartItems.reduce((sum, item) => 
        sum + (item.price * item.quantity), 0
    ) * 1.13;
    
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login to place order');
        window.location.href = 'login.html';
        return;
    }

    try {
        const orderData = {
            customerName: fullName,
            customerEmail: currentUser,
            userId: currentUser,
            items: cartItems.map(item => ({
                productId: item.productId,
                quantity: item.quantity
            })),
            total: total,
            shipping: {
                name: fullName,
                address: address,
                city: city,
                postalCode: postalCode,
                phone: phone
            }
        };
        
        const response = await fetch(`${API_URL}${CONFIG.api.endpoints.orders}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        const data = await response.json();

        if (data.success) {
            // Clear cart using user-specific key
            const userCartKey = `beanByteCart_${currentUser}`;
            localStorage.removeItem(userCartKey);
            alert('Order placed successfully! Order ID: ' + data.order.orderId);
            window.location.href = 'index.html';
        } else {
            alert('Error placing order: ' + (data.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Order error:', error);
        alert('Error placing order. Please try again.');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('card-element')) {
        initializeStripe();
        loadOrderSummary();
        updateCartCount();
    }
});