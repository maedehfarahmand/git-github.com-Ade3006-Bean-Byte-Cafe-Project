function renderCart() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        document.getElementById('cart-content').innerHTML = '<div class="cart-empty">Please <a href="login.html">login</a> to view your cart.</div>';
        return;
    }
    
    const cartContent = document.getElementById('cart-content');
    
    if (!cart || cart.length === 0) {
        cartContent.innerHTML = '<div class="cart-empty">Your cart is empty. <a href="products.html">Browse our menu</a> to add items!</div>';
        return;
    }
    
    const total = getCartTotal();
    
    cartContent.innerHTML = `
        <div class="cart-items">
            ${cart.map(item => `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-details">
                            ${item.quantity} × $${item.price.toFixed(2)} = $${(item.quantity * item.price).toFixed(2)}
                        </div>
                    </div>
                    <button class="cart-item-remove" onclick="handleRemoveItem('${item.productId}')">Remove</button>
                </div>
            `).join('')}
        </div>
        
        <div class="cart-summary">
            <div class="cart-total">
                <div class="total-row">
                    <span>Total:</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
                <form class="checkout-form" onsubmit="handleCheckout(event)">
                    <div class="form-group">
                        <label for="customer-name">Your Name *</label>
                        <input type="text" id="customer-name" required placeholder="Enter your name">
                    </div>
                    <div class="form-group">
                        <label for="customer-email">Your Email *</label>
                        <input type="email" id="customer-email" required placeholder="Enter your email" value="${currentUser}">
                    </div>
                    <button type="submit" class="checkout-btn" id="checkout-btn">Place Order</button>
                </form>
            </div>
        </div>
    `;
}

function handleRemoveItem(productId) {
    removeFromCart(productId);
    renderCart();
}

async function handleCheckout(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login to place order');
        window.location.href = 'login.html';
        return;
    }
    
    const name = document.getElementById('customer-name').value;
    const email = document.getElementById('customer-email').value;
    const checkoutBtn = document.getElementById('checkout-btn');
    
    checkoutBtn.disabled = true;
    checkoutBtn.textContent = 'Processing...';
    
    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                customerName: name,
                customerEmail: email,
                userId: currentUser,
                items: cart.map(item => ({
                    productId: item.productId,
                    quantity: item.quantity
                }))
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccessModal(data.order);
            clearCart();
            renderCart();
        } else {
            showError(data.error || 'Failed to place order');
        }
    } catch (error) {
        console.error('Error placing order:', error);
        showError('Failed to place order. Please try again.');
    } finally {
        checkoutBtn.disabled = false;
        checkoutBtn.textContent = 'Place Order';
    }
}

function showSuccessModal(order) {
    const modal = document.getElementById('success-modal');
    const orderDetails = document.getElementById('order-details');
    
    orderDetails.innerHTML = `
        <strong>Order ID:</strong> ${order.orderId.substring(0, 8).toUpperCase()}<br><br>
        <strong>Total:</strong> $${parseFloat(order.total).toFixed(2)}<br><br>
        A confirmation email will be sent to <strong>${order.customerEmail}</strong>
    `;
    
    modal.classList.add('active');
}

function closeModal() {
    const modal = document.getElementById('success-modal');
    modal.classList.remove('active');
    window.location.href = 'products.html';
}

document.addEventListener('DOMContentLoaded', function() {
    renderCart();
});