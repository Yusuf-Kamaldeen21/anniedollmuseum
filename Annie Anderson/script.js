//here slider button
	"use strict";

let next = document.querySelector(".next");
let prev = document.querySelector(".prev");
if (next) next.addEventListener("click", function () {
  let items = document.querySelectorAll(".item");
  document.querySelector(".slide").appendChild(items[0]);
});
if (prev) prev.addEventListener("click", function () {
  let items = document.querySelectorAll(".item");
  document.querySelector(".slide").prepend(items[items.length - 1]);
}
);


// Shopping Cart State (persistent via localStorage)
const CART_KEY = 'dollCart_v1';
let cart = [];
// initialize cart from localStorage
try {
    const raw = localStorage.getItem(CART_KEY);
    cart = raw ? JSON.parse(raw) : [];
} catch (e) {
    cart = [];
}
// Ensure UI reflects persisted cart on load
updateCartBadge();
// updateCartDisplay may depend on DOM; call once DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    try { updateCartDisplay(); } catch(e) { /* ignore if elements missing on some pages */ }
});

// When the page becomes visible again (back navigation, bfcache restore), re-sync cart
function syncCartFromStorage() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        cart = raw ? JSON.parse(raw) : [];
    } catch (e) {
        cart = [];
    }
    try { updateCartBadge(); } catch(e) {}
    try { updateCartDisplay(); } catch(e) {}
}

window.addEventListener('pageshow', (e) => {
    // pageshow fires on bfcache restore and normal load
    syncCartFromStorage();
});

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncCartFromStorage();
});

// dollData is provided by doll-data.js and available at window.dollData

// Collection Information
const collectionInfo = {
    vintage: {
        title: 'Vintage Collection',
        description: 'Step back in time with our exquisite vintage dolls. Each piece is crafted to capture the elegance and grace of bygone eras, from Victorian grandeur to Edwardian sophistication.',
        icon: '👑'
    },
    fantasy: {
        title: 'Fantasy Collection',
        description: 'Enter a world of magic and wonder! Our fantasy collection brings mythical creatures and fairytale dreams to life with enchanting details and whimsical designs.',
        icon: '✨'
    },
    modern: {
        title: 'Modern Collection',
        description: 'Contemporary style meets artistic craftsmanship. Our modern dolls celebrate today\'s diverse fashions, trends, and personalities with bold and beautiful designs.',
        icon: '🌟'
    },
    cultural: {
        title: 'Cultural Collection',
        description: 'Celebrate the beauty of cultures from around the world. Each doll honors traditional dress, customs, and heritage with authentic details and respectful craftsmanship.',
        icon: '🌺'
    }
};

// Mobile Menu Toggle
const mobileMenu = document.getElementById('mobileMenu');
const navContent = document.querySelector('.nav-content');

if (mobileMenu && navContent) {
    mobileMenu.addEventListener('click', () => {
        navContent.classList.toggle('active');
    });
}

// Close mobile menu when clicking a link
document.querySelectorAll('.nav-links a, .shop-now-btn').forEach(link => {
    link.addEventListener('click', () => {
        navContent.classList.remove('active');
    });
});

// Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            // Close mobile nav if open
            if (navContent && navContent.classList.contains('active')) {
                navContent.classList.remove('active');
            }
        }
    });
});

// Initialize Intersection Observer when DOM is ready
function initIntersectionObserver() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('section').forEach(section => {
        observer.observe(section);
        // Trigger visibility check on page load for sections already in viewport
        if (section.getBoundingClientRect().top < window.innerHeight) {
            section.classList.add('visible');
        }
    });
}

// Wait for DOM to be ready before initializing
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initIntersectionObserver);
} else {
    initIntersectionObserver();
}

// Add to Cart Functionality
document.querySelectorAll('.add-cart-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.stopPropagation();
        const dollId = this.getAttribute('data-doll-id');
        console.log('Adding to cart:', dollId);
        addToCart(dollId);
        showNotification('Added to cart! 🛒');
    });
});

// View More Functionality: navigate to dedicated detail page
document.querySelectorAll('.view-more-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.stopPropagation();
        const dollId = this.getAttribute('data-doll-id');
        window.location.href = `doll-detail.html?doll=${encodeURIComponent(dollId)}&source=gallery`;
    });
});

// Add to Cart Function
function addToCart(dollId) {
    const existingItem = cart.find(item => item.id === dollId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
    const dd = window.dollData || {};
    const itemData = dd && dd[dollId] ? dd[dollId] : { name: dollId, price: 0 };
        cart.push({
            id: dollId,
            ...itemData,
            quantity: 1
        });
    }
    saveCart();
    updateCartBadge();
    updateCartDisplay();
}

function saveCart() {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {
        console.error('Failed to save cart', e);
    }
}

// Update Cart Badge
function updateCartBadge() {
    const cartCount = document.getElementById('cartCount');
    if (!cartCount) return;
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (totalItems > 0) {
        cartCount.textContent = totalItems;
        cartCount.style.display = 'flex';
    } else {
        cartCount.style.display = 'none';
    }
}

// Sync cart when other pages/tabs update localStorage
window.addEventListener('storage', (e) => {
    if (e.key === CART_KEY) {
        try {
            cart = e.newValue ? JSON.parse(e.newValue) : [];
        } catch (err) {
            cart = [];
        }
        updateCartBadge();
        updateCartDisplay();
    }
});

// Show Cart (guarded)
const cartBadgeEl = document.getElementById('cartBadge');
if (cartBadgeEl) cartBadgeEl.addEventListener('click', showCart);

function showCart() {
    // Check if we're on a page with a shop section
    const shopEl = document.getElementById('shop');
    
    if (shopEl) {
        // On index.html or doll-detail.html: hide other sections and show shop
        hideAllSections();
        shopEl.style.display = 'block';
        // ensure detailMain is hidden if present
        const detailEl = document.getElementById('detailMain') || document.getElementById('dollDetail');
        if (detailEl) detailEl.style.display = 'none';
    } else {
        // On collection.html: scroll to top (cart content will be managed by page-specific logic)
        // Cart is displayed as overlay or modal via CSS classes
        const cartContainer = document.querySelector('.shop-section, [id*="cart"], [id*="shop"]');
        if (cartContainer) {
            cartContainer.style.display = 'block';
        }
    }
    
    updateCartDisplay();
    window.scrollTo(0, 0);
}

// Update Cart Display
function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align: center; color: #8a7a9b;">Your cart is empty. Start adding dolls! 🎀</p>';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <button class="remove-item" data-id="${item.id}">×</button>
                <div class="cart-item-image">${item.icon}</div>
                <div class="cart-item-details">
                    <h3>${item.name}</h3>
                    <div class="cart-item-price">₦${item.price.toLocaleString()}</div>
                    <div class="quantity-control">
                        <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                        <span class="quantity-display" data-id="qty-${item.id}">${item.quantity}</span>
                        <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    </div>
                </div>
            </div>
        `).join('');

        // Use event delegation for cart item buttons so each click reliably maps to the correct id
        // Remove any previous handler to avoid duplicates
        cartItemsContainer.onclick = function(e) {
            const btn = e.target.closest('button');
            if (!btn || !cartItemsContainer.contains(btn)) return;
            const id = btn.getAttribute('data-id');
            if (!id) return;
            if (btn.classList.contains('remove-item')) {
                removeFromCart(id);
            } else if (btn.classList.contains('decrease')) {
                decreaseQuantity(id);
            } else if (btn.classList.contains('increase')) {
                increaseQuantity(id);
            }
        };
    }
    
    updateCartSummary();
}

// Cart Functions
window.removeFromCart = function(dollId) {
    cart = cart.filter(item => item.id !== dollId);
    saveCart();
    updateCartBadge();
    updateCartDisplay();
    updateCartSummary();
    showNotification('Item removed from cart');
};

window.increaseQuantity = function(dollId) {
    const item = cart.find(item => item.id === dollId);
    if (item) {
        item.quantity += 1;
        saveCart();
        updateCartBadge();
        updateCartDisplay();
        updateCartSummary();
    }
};

window.decreaseQuantity = function(dollId) {
    const item = cart.find(item => item.id === dollId);
    if (item) {
        if (item.quantity > 1) {
            item.quantity -= 1;
            saveCart();
            updateCartBadge();
            updateCartDisplay();
            updateCartSummary();
        } else {
            // if quantity is 1 and user clicks decrease, remove the item
            removeFromCart(dollId);
        }
    }
};

// Update Cart Summary
function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = cart.length > 0 ? 2000 : 0;
    const total = subtotal + shipping;
    
    document.getElementById('subtotal').textContent = `₦${subtotal.toLocaleString()}`;
    document.getElementById('shipping').textContent = `₦${shipping.toLocaleString()}`;
    document.getElementById('total').textContent = `₦${total.toLocaleString()}`;
}

// Show Doll Detail
function showDollDetail(dollId) {
    const dd = window.dollData || {};
    const doll = dd[dollId];
    const detailSection = document.getElementById('dollDetail');
    const detailContent = document.getElementById('detailContent');
    
    detailContent.innerHTML = `
        <div class="detail-image-section">
            <div class="detail-main-image">${doll.icon}</div>
        </div>
        <div class="detail-info">
            <h1>${doll.name}</h1>
            <div class="detail-price">₦${doll.price.toLocaleString()}</div>
            <p class="detail-description">${doll.description}</p>
            
            <div class="detail-features">
                <h3>✨ Features & Details</h3>
                <ul>
                    ${doll.features.map(feature => `<li>🎀 ${feature}</li>`).join('')}
                </ul>
            </div>
            
            <div class="detail-actions">
                <button class="cta-btn" onclick="addToCartFromDetail('${dollId}')">Add to Cart 🛒</button>
                <button class="btn-secondary" onclick="buyNow('${dollId}')">Buy Now</button>
            </div>
        </div>
    `;
    
    hideAllSections();
    detailSection.style.display = 'block';
    // Smoothly scroll to the doll detail section so the hero doesn't remain visible
    detailSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Give focus to the detail container for accessibility
    const firstFocusable = detailSection.querySelector('.detail-container') || detailSection;
    if (firstFocusable && typeof firstFocusable.focus === 'function') {
        firstFocusable.focus({ preventScroll: true });
    }
}

// Add to Cart from Detail
window.addToCartFromDetail = function(dollId) {
    addToCart(dollId);
    showNotification('Added to cart! 🎉');
};

// Buy Now
window.buyNow = function(dollId) {
    addToCart(dollId);
    showCart();
};

  // Back Buttons (guarded: only attach if the element exists)
  const backToGalleryBtn = document.getElementById('backToGallery');
  if (backToGalleryBtn) {
    backToGalleryBtn.addEventListener('click', () => {
      // Check which page we're on
      const isDetailPage = window.location.pathname.includes('doll-detail.html');
      const isCollectionPage = window.location.pathname.includes('collection.html');
      
      if (isDetailPage || isCollectionPage) {
        // On detail or collection page: close the cart and show the detail/collection content
        const shopSection = document.getElementById('shop');
        if (shopSection) shopSection.style.display = 'none';
        const detailMain = document.getElementById('detailMain');
        if (detailMain) detailMain.style.display = 'block';
      } else {
        // On index.html: close the cart and show gallery
        const shopSection = document.getElementById('shop');
        if (shopSection) shopSection.style.display = 'none';
        if (window.hideAllSections && window.showAllSections) {
          hideAllSections();
          showAllSections();
        }
      }
    });
  }

  const backToGalleryFromDetailBtn = document.getElementById('backToGalleryFromDetail');
  if (backToGalleryFromDetailBtn) {
    backToGalleryFromDetailBtn.addEventListener('click', () => {
      hideAllSections();
      showAllSections();
    });
  }

  const backFromCollectionBtn = document.getElementById('backFromCollection');
  if (backFromCollectionBtn) {
    backFromCollectionBtn.addEventListener('click', () => {
      hideAllSections();
      showAllSections();
      const tourEl = document.getElementById('tour');
      if (tourEl) tourEl.scrollIntoView({ behavior: 'smooth' });
    });
  }

// Show Collection Function
// Navigate to a dedicated collection page for a collection
window.showCollection = function(collectionType) {
    // Navigate to collection.html with the collection name as a query parameter
    window.location.href = `collection.html?collection=${encodeURIComponent(collectionType)}`;
};

// Attach event listeners to collection page buttons
function attachCollectionEventListeners() {
    // Add to Cart buttons
    document.querySelectorAll('#collectionGrid .add-cart-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const dollId = this.getAttribute('data-doll-id');
            addToCart(dollId);
            showNotification('Added to cart! 🛒');
        });
    });

    // View More buttons
    document.querySelectorAll('#collectionGrid .view-more-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const dollId = this.getAttribute('data-doll-id');
            showDollDetail(dollId);
        });
    });
}


  // Hide/Show Sections (safe: only change style if element exists)
  function hideAllSections() {
        // include page-specific detail IDs so they are hidden when showing the cart
        const ids = ['home', 'about', 'gallery', 'tour', 'testimonials', 'contact', 'shop', 'dollDetail', 'collectionPage', 'detailMain'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  }

  function showAllSections() {
    const map = {
      'home': 'flex',
      'about': 'block',
      'gallery': 'block',
      'tour': 'block',
      'testimonials': 'block',
      'contact': 'block'
    };
    Object.entries(map).forEach(([id, display]) => {
      const el = document.getElementById(id);
      if (el) el.style.display = display;
    });
  }

// Notification Function
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 30px;
        background: linear-gradient(135deg, #ffc9e0, #e6d5f5);
        color: white;
        padding: 1rem 2rem;
        border-radius: 25px;
        box-shadow: 0 10px 30px rgba(90, 74, 107, 0.3);
        z-index: 9999;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Checkout (guarded)
const checkoutBtn = document.getElementById('checkoutBtn');
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('Your cart is empty!');
            return;
        }
        showNotification('Proceeding to checkout... 💳');
        setTimeout(() => {
            alert('Payment integration coming soon! For now, please contact us to complete your order. 🎀');
        }, 1000);
    });
}

// Contact Form (guarded)
const contactFormEl = document.getElementById('contactForm');
if (contactFormEl) {
    contactFormEl.addEventListener('submit', (e) => {
        e.preventDefault();
    alert("Thank you for your message! We'll get back to you soon. 💌");
        e.target.reset();
    });
}

// Newsletter Form (guarded)
const newsletterFormEl = document.getElementById('newsletterForm');
if (newsletterFormEl) {
    newsletterFormEl.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Thank you for subscribing! 🎀');
        e.target.reset();
    });
}

// Sticky Navigation
window.addEventListener('scroll', () => {
    const nav = document.querySelector('nav');
    if (window.scrollY > 100) {
        nav.style.padding = '0.5rem 5%';
    } else {
        nav.style.padding = '1rem 5%';
    }
});
