const API_URL = 'YOUR_API_GATEWAY_URL_HERE';

let cart = [];

function initCart() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        cart = [];
        updateCartCount();
        return;
    }
    
    const userCartKey = `beanByteCart_${currentUser}`;
    const savedCart = localStorage.getItem(userCartKey);
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
    updateCartCount();
}

function saveCart() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        console.warn('No user logged in');
        return;
    }
    
    const userCartKey = `beanByteCart_${currentUser}`;
    localStorage.setItem(userCartKey, JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = `(${totalItems})`;
    }
}

function addToCart(product, quantity = 1) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login to add items to cart');
        window.location.href = 'login.html';
        return;
    }
    
    const existingItem = cart.find(item => item.productId === product.productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            productId: product.productId,
            name: product.name,
            price: parseFloat(product.price),
            quantity: quantity,
            image: product.image
        });
    }
    
    saveCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.productId !== productId);
    saveCart();
}

function updateCartQuantity(productId, quantity) {
    const item = cart.find(item => item.productId === productId);
    if (item) {
        item.quantity = quantity;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
        }
    }
}

function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function clearCart() {
    cart = [];
    saveCart();
}

function showError(message) {
    const errorDiv = document.getElementById('error');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    initCart();
});