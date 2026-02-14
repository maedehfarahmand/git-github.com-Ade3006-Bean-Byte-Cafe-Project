// Products page functionality
let products = [];
let productQuantities = {};

// Load products from API
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();
        
        if (data.success) {
            products = data.products;
            renderProducts();
            document.getElementById('loading').style.display = 'none';
        } else {
            showError('Failed to load products');
        }
    } catch (error) {
        console.error('Error loading products:', error);
        showError('Failed to connect to server. Please check your API URL configuration.');
    }
}

// Render products grid
function renderProducts() {
    const productsGrid = document.getElementById('products-grid');
    
    if (!products || products.length === 0) {
        productsGrid.innerHTML = '<p class="loading">No products available.</p>';
        return;
    }
    
    productsGrid.innerHTML = products.map(product => {
        const quantity = productQuantities[product.productId] || 0;
        return `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/400x250?text=No+Image'">
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-footer">
                        <span class="product-price">$${parseFloat(product.price).toFixed(2)}</span>
                        <div class="quantity-controls">
                            <button class="quantity-btn" onclick="updateProductQuantity('${product.productId}', -1)">−</button>
                            <span class="quantity-display" id="qty-${product.productId}">${quantity}</span>
                            <button class="quantity-btn" onclick="updateProductQuantity('${product.productId}', 1)">+</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Update product quantity display and cart
function updateProductQuantity(productId, change) {
    const product = products.find(p => p.productId === productId);
    if (!product) return;
    
    const currentQty = productQuantities[productId] || 0;
    const newQty = currentQty + change;
    
    if (newQty < 0) return;
    
    productQuantities[productId] = newQty;
    
    // Update display
    const qtyDisplay = document.getElementById(`qty-${productId}`);
    if (qtyDisplay) {
        qtyDisplay.textContent = newQty;
    }
    
    // Update cart
    if (newQty === 0) {
        removeFromCart(productId);
    } else {
        // Update or add to cart
        updateCartQuantity(productId, newQty);
        if (!cart.find(item => item.productId === productId)) {
            addToCart(product, newQty);
        }
    }
}

// Initialize products page
document.addEventListener('DOMContentLoaded', function() {
    // Load existing cart quantities
    cart.forEach(item => {
        productQuantities[item.productId] = item.quantity;
    });
    
    loadProducts();
});
