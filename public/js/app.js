/**
 * FreshCart — Main Application
 * Handles UI rendering, state management, and user interactions.
 */
(function () {
  'use strict';

  /* ============================
     STATE
     ============================ */
  const state = {
    products: [],
    cart: { items: [], subtotal: 0, deliveryFee: 0, total: 0 },
    currentCategory: 'all',
    searchQuery: '',
    cartOpen: false,
    currentView: 'products' // 'products' | 'checkout' | 'confirmation' | 'admin'
  };

  const CATEGORIES = [
    { id: 'all', label: 'All', icon: '🛒' },
    { id: 'fruits', label: 'Fruits', icon: '🍎' },
    { id: 'vegetables', label: 'Vegetables', icon: '🥦' },
    { id: 'dairy', label: 'Dairy & Eggs', icon: '🥛' },
    { id: 'bakery', label: 'Bakery', icon: '🍞' },
    { id: 'beverages', label: 'Beverages', icon: '🍊' },
    { id: 'pantry', label: 'Pantry', icon: '🫒' },
    { id: 'snacks', label: 'Snacks', icon: '🍫' }
  ];

  /* ============================
     DOM REFERENCES
     ============================ */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const els = {
    header: $('#main-header'),
    searchInput: $('#search-input'),
    cartToggle: $('#cart-toggle'),
    cartBadge: $('#cart-badge'),
    shopNowBtn: $('#shop-now-btn'),
    logoLink: $('#logo-link'),
    // Categories
    categoryFilters: $('#category-filters'),
    // Products
    productsView: $('#products-view'),
    productsTitle: $('#products-title'),
    productsCount: $('#products-count'),
    productsGrid: $('#products-grid'),
    productsEmpty: $('#products-empty'),
    // Cart
    cartOverlay: $('#cart-overlay'),
    cartSidebar: $('#cart-sidebar'),
    cartClose: $('#cart-close'),
    cartBody: $('#cart-body'),
    cartFooter: $('#cart-footer'),
    // Checkout
    checkoutView: $('#checkout-view'),
    checkoutBackBtn: $('#checkout-back-btn'),
    checkoutForm: $('#checkout-form'),
    checkoutSummary: $('#checkout-summary'),
    // Confirmation
    confirmationView: $('#confirmation-view'),
    confirmationCard: $('#confirmation-card'),
    // Admin Orders
    adminOrdersView: $('#admin-orders-view'),
    adminBackBtn: $('#admin-back-btn'),
    adminOrdersBtn: $('#admin-orders-btn'),
    adminStats: $('#admin-stats'),
    adminOrdersList: $('#admin-orders-list'),
    refreshOrdersBtn: $('#refresh-orders-btn'),
    // Toast
    toastContainer: $('#toast-container'),
    // Hero
    heroSection: $('#hero-section'),
    // Categories section
    categoriesSection: $('#categories-section')
  };

  /* ============================
     INITIALIZATION
     ============================ */
  async function init() {
    renderCategories();
    bindEvents();
    await loadProducts();
    await loadCart();
    handleScroll();
  }

  /* ============================
     DATA LOADING
     ============================ */
  async function loadProducts() {
    try {
      const products = await API.getProducts(state.currentCategory, state.searchQuery);
      state.products = products;
      renderProducts();
    } catch (err) {
      console.error('Failed to load products:', err);
      toast('Failed to load products', 'error');
    }
  }

  async function loadCart() {
    try {
      state.cart = await API.getCart();
      updateCartBadge();
      renderCartBody();
      renderCartFooter();
    } catch (err) {
      console.error('Failed to load cart:', err);
    }
  }

  /* ============================
     CATEGORY RENDERING
     ============================ */
  function renderCategories() {
    els.categoryFilters.innerHTML = CATEGORIES.map(cat => `
      <button class="category-pill ${cat.id === state.currentCategory ? 'category-pill--active' : ''}"
              data-category="${cat.id}" id="cat-${cat.id}">
        <span class="category-pill__icon">${cat.icon}</span>
        ${cat.label}
      </button>
    `).join('');
  }

  /* ============================
     PRODUCT RENDERING
     ============================ */
  function renderProducts() {
    const products = state.products;
    const cat = CATEGORIES.find(c => c.id === state.currentCategory);
    els.productsTitle.textContent = cat ? cat.label : 'All Products';
    if (state.currentCategory === 'all') els.productsTitle.textContent = 'All Products';
    els.productsCount.textContent = `${products.length} item${products.length !== 1 ? 's' : ''}`;

    if (products.length === 0) {
      els.productsGrid.classList.add('hidden');
      els.productsEmpty.classList.remove('hidden');
      return;
    }

    els.productsGrid.classList.remove('hidden');
    els.productsEmpty.classList.add('hidden');

    els.productsGrid.innerHTML = products.map(product => `
      <article class="product-card" data-id="${product.id}" id="product-${product.id}">
        <div class="product-card__image" style="background: linear-gradient(135deg, ${product.gradient[0]}, ${product.gradient[1]})">
          <span class="product-card__emoji">${product.emoji}</span>
          <span class="product-card__category">${product.category}</span>
          <span class="product-card__rating">⭐ ${product.rating}</span>
        </div>
        <div class="product-card__body">
          <h3 class="product-card__name">${product.name}</h3>
          <p class="product-card__desc">${product.description}</p>
          <div class="product-card__footer">
            <div>
              <span class="product-card__price">$${product.price.toFixed(2)}</span>
              <span class="product-card__unit">/ ${product.unit}</span>
            </div>
            <button class="product-card__add" data-product-id="${product.id}" aria-label="Add ${product.name} to cart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <span>Add</span>
            </button>
          </div>
        </div>
      </article>
    `).join('');
  }

  /* ============================
     CART RENDERING
     ============================ */
  function renderCartBody() {
    const items = state.cart.items;

    if (items.length === 0) {
      els.cartBody.innerHTML = `
        <div class="cart__empty">
          <span class="cart__empty-icon">🛒</span>
          <p class="cart__empty-text">Your cart is empty</p>
          <p class="cart__empty-sub">Start adding fresh groceries!</p>
        </div>
      `;
      return;
    }

    els.cartBody.innerHTML = items.map(item => `
      <div class="cart-item" data-product-id="${item.productId}">
        <div class="cart-item__emoji">${item.emoji}</div>
        <div class="cart-item__info">
          <div class="cart-item__name">${item.name}</div>
          <div class="cart-item__price">$${item.price.toFixed(2)} / ${item.unit}</div>
          <div class="cart-item__controls">
            <button class="cart-item__qty-btn" data-action="decrease" data-product-id="${item.productId}" aria-label="Decrease quantity">−</button>
            <span class="cart-item__qty">${item.quantity}</span>
            <button class="cart-item__qty-btn" data-action="increase" data-product-id="${item.productId}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="cart-item__right">
          <span class="cart-item__total">$${(item.price * item.quantity).toFixed(2)}</span>
          <button class="cart-item__remove" data-action="remove" data-product-id="${item.productId}">Remove</button>
        </div>
      </div>
    `).join('');
  }

  function renderCartFooter() {
    const cart = state.cart;

    if (cart.items.length === 0) {
      els.cartFooter.innerHTML = '';
      return;
    }

    els.cartFooter.innerHTML = `
      <div class="cart__totals">
        <div class="cart__total-row">
          <span class="cart__total-row--label">Subtotal</span>
          <span>$${cart.subtotal.toFixed(2)}</span>
        </div>
        <div class="cart__total-row">
          <span class="cart__total-row--label">Delivery Fee</span>
          <span>$${cart.deliveryFee.toFixed(2)}</span>
        </div>
        <div class="cart__total-row cart__total-row--grand">
          <span>Total</span>
          <span>$${cart.total.toFixed(2)}</span>
        </div>
      </div>
      <button class="cart__checkout-btn" id="go-checkout-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        Proceed to Checkout
      </button>
      <button class="cart__clear" id="clear-cart-btn">Clear Cart</button>
    `;
  }

  function updateCartBadge() {
    const count = state.cart.items.reduce((sum, i) => sum + i.quantity, 0);
    els.cartBadge.textContent = count;
    // Bump animation
    els.cartBadge.classList.remove('bump');
    void els.cartBadge.offsetWidth; // trigger reflow
    els.cartBadge.classList.add('bump');
  }

  /* ============================
     CHECKOUT RENDERING
     ============================ */
  function renderCheckoutSummary() {
    const cart = state.cart;
    els.checkoutSummary.innerHTML = `
      <h3 class="checkout__summary-title">🛒 Order Summary</h3>
      <div class="checkout__summary-items">
        ${cart.items.map(item => `
          <div class="checkout__summary-item">
            <div class="checkout__summary-item-name">
              <span class="checkout__summary-item-emoji">${item.emoji}</span>
              <span class="checkout__summary-item-label">${item.name}</span>
              <span class="checkout__summary-item-qty">×${item.quantity}</span>
            </div>
            <span class="checkout__summary-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        `).join('')}
      </div>
      <div class="cart__totals">
        <div class="cart__total-row">
          <span class="cart__total-row--label">Subtotal</span>
          <span>$${cart.subtotal.toFixed(2)}</span>
        </div>
        <div class="cart__total-row">
          <span class="cart__total-row--label">Delivery Fee</span>
          <span>$${cart.deliveryFee.toFixed(2)}</span>
        </div>
        <div class="cart__total-row cart__total-row--grand">
          <span>Total</span>
          <span>$${cart.total.toFixed(2)}</span>
        </div>
      </div>
    `;
  }

  /* ============================
     CONFIRMATION RENDERING
     ============================ */
  function renderConfirmation(order) {
    els.confirmationCard.innerHTML = `
      <div class="confirmation__icon">✅</div>
      <h2 class="confirmation__title">Order Placed!</h2>
      <p class="confirmation__subtitle">Thank you, ${order.customer.name}! Your groceries are on the way.</p>
      <div class="confirmation__order-id">${order.id}</div>
      <div class="confirmation__details">
        <div class="confirmation__detail-row">
          <span class="confirmation__detail-label">Items</span>
          <span class="confirmation__detail-value">${order.items.length} product${order.items.length !== 1 ? 's' : ''}</span>
        </div>
        <div class="confirmation__detail-row">
          <span class="confirmation__detail-label">Subtotal</span>
          <span class="confirmation__detail-value">$${order.subtotal.toFixed(2)}</span>
        </div>
        <div class="confirmation__detail-row">
          <span class="confirmation__detail-label">Delivery Fee</span>
          <span class="confirmation__detail-value">$${order.deliveryFee.toFixed(2)}</span>
        </div>
        <div class="confirmation__detail-row confirmation__detail-row--total">
          <span class="confirmation__detail-label">Total</span>
          <span class="confirmation__detail-value" style="color: var(--primary-dark);">$${order.total.toFixed(2)}</span>
        </div>
        <div class="confirmation__detail-row" style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border-light);">
          <span class="confirmation__detail-label">Deliver to</span>
          <span class="confirmation__detail-value">${order.customer.address}</span>
        </div>
        <div class="confirmation__detail-row">
          <span class="confirmation__detail-label">Status</span>
          <span class="confirmation__detail-value" style="color: var(--primary);">✓ ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
        </div>
      </div>
      <div class="confirmation__actions">
        <button class="btn btn--primary btn--lg" id="continue-shopping-btn">
          Continue Shopping
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </div>
    `;
  }

  /* ============================
     ADMIN ORDERS DASHBOARD
     ============================ */
  async function renderAdminOrders() {
    try {
      const orders = await API.getOrders();

      // Stats
      const totalOrders = orders.length;
      const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
      const totalItems = orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);

      els.adminStats.innerHTML = `
        <div class="admin__stat-card">
          <div class="admin__stat-icon admin__stat-icon--orders">📦</div>
          <div>
            <div class="admin__stat-value">${totalOrders}</div>
            <div class="admin__stat-label">Total Orders</div>
          </div>
        </div>
        <div class="admin__stat-card">
          <div class="admin__stat-icon admin__stat-icon--revenue">💰</div>
          <div>
            <div class="admin__stat-value">$${totalRevenue.toFixed(2)}</div>
            <div class="admin__stat-label">Total Revenue</div>
          </div>
        </div>
        <div class="admin__stat-card">
          <div class="admin__stat-icon admin__stat-icon--items">🛍️</div>
          <div>
            <div class="admin__stat-value">${totalItems}</div>
            <div class="admin__stat-label">Items Sold</div>
          </div>
        </div>
      `;

      // Order cards
      if (orders.length === 0) {
        els.adminOrdersList.innerHTML = `
          <div class="admin__empty">
            <span class="admin__empty-icon">📋</span>
            <p class="admin__empty-text">No orders yet</p>
            <p class="admin__empty-sub">Orders will appear here once customers place them</p>
          </div>
        `;
        return;
      }

      // Show newest orders first
      const sorted = [...orders].reverse();

      els.adminOrdersList.innerHTML = sorted.map(order => {
        const date = new Date(order.createdAt);
        const dateStr = date.toLocaleDateString('en-US', {
          month: 'short', day: 'numeric', year: 'numeric',
          hour: '2-digit', minute: '2-digit'
        });

        const fullAddress = [
          order.customer.address,
          order.customer.city,
          order.customer.state,
          order.customer.zip
        ].filter(Boolean).join(', ');

        return `
          <div class="admin__order-card">
            <div class="admin__order-top">
              <span class="admin__order-id">${order.id}</span>
              <span class="admin__order-date">${dateStr}</span>
              <span class="admin__order-status">${order.status}</span>
            </div>
            <div class="admin__order-body">
              <div class="admin__order-customer">
                <div class="admin__order-customer-title">👤 Customer Details</div>
                <div class="admin__order-detail">
                  <span class="admin__order-detail-icon">👤</span>
                  <span class="admin__order-detail-label">Name</span>
                  <span class="admin__order-detail-value"><strong>${order.customer.name}</strong></span>
                </div>
                <div class="admin__order-detail">
                  <span class="admin__order-detail-icon">📱</span>
                  <span class="admin__order-detail-label">Phone</span>
                  <span class="admin__order-detail-value">
                    <a href="tel:${order.customer.phone}">${order.customer.phone}</a>
                  </span>
                </div>
                <div class="admin__order-detail">
                  <span class="admin__order-detail-icon">📧</span>
                  <span class="admin__order-detail-label">Email</span>
                  <span class="admin__order-detail-value">
                    <a href="mailto:${order.customer.email}">${order.customer.email}</a>
                  </span>
                </div>
                <div class="admin__order-detail">
                  <span class="admin__order-detail-icon">📍</span>
                  <span class="admin__order-detail-label">Address</span>
                  <span class="admin__order-detail-value">${fullAddress}</span>
                </div>
                ${order.customer.notes ? `
                <div class="admin__order-detail">
                  <span class="admin__order-detail-icon">📝</span>
                  <span class="admin__order-detail-label">Notes</span>
                  <span class="admin__order-detail-value">${order.customer.notes}</span>
                </div>` : ''}
              </div>
              <div class="admin__order-items-section">
                <div class="admin__order-items-title">🛒 Items Ordered</div>
                ${order.items.map(item => `
                  <div class="admin__order-item-row">
                    <span class="admin__order-item-name">
                      ${item.emoji} ${item.name} <span style="color:var(--text-muted)">×${item.quantity}</span>
                    </span>
                    <span class="admin__order-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="admin__order-total-bar">
              <span>Total (incl. $${order.deliveryFee.toFixed(2)} delivery)</span>
              <span class="admin__order-total-amount">$${order.total.toFixed(2)}</span>
            </div>
          </div>
        `;
      }).join('');

    } catch (err) {
      console.error('Failed to load orders:', err);
      toast('Failed to load orders', 'error');
    }
  }

  /* ============================
     VIEW SWITCHING
     ============================ */
  function showView(view) {
    state.currentView = view;
    els.productsView.classList.toggle('hidden', view !== 'products');
    els.checkoutView.classList.toggle('hidden', view !== 'checkout');
    els.confirmationView.classList.toggle('hidden', view !== 'confirmation');
    els.adminOrdersView.classList.toggle('hidden', view !== 'admin');
    els.heroSection.classList.toggle('hidden', view !== 'products');
    els.categoriesSection.classList.toggle('hidden', view !== 'products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ============================
     CART SIDEBAR
     ============================ */
  function openCart() {
    state.cartOpen = true;
    els.cartSidebar.classList.add('open');
    els.cartOverlay.classList.remove('hidden');
    requestAnimationFrame(() => els.cartOverlay.classList.add('visible'));
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    state.cartOpen = false;
    els.cartSidebar.classList.remove('open');
    els.cartOverlay.classList.remove('visible');
    setTimeout(() => {
      els.cartOverlay.classList.add('hidden');
      document.body.style.overflow = '';
    }, 300);
  }

  /* ============================
     TOAST
     ============================ */
  function toast(message, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.innerHTML = `
      <span class="toast__icon">${type === 'success' ? '✓' : '✕'}</span>
      <span>${message}</span>
    `;
    els.toastContainer.appendChild(el);

    setTimeout(() => {
      el.classList.add('toast--exit');
      el.addEventListener('animationend', () => el.remove());
    }, 2500);
  }

  /* ============================
     EVENT BINDING
     ============================ */
  function bindEvents() {
    // Header scroll shadow
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Logo / home
    els.logoLink.addEventListener('click', (e) => {
      e.preventDefault();
      showView('products');
    });

    // Shop now
    els.shopNowBtn.addEventListener('click', () => {
      document.getElementById('categories-section').scrollIntoView({ behavior: 'smooth' });
    });

    // Search
    let searchTimeout;
    els.searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        state.searchQuery = els.searchInput.value.trim();
        loadProducts();
      }, 300);
    });

    // Category filters
    els.categoryFilters.addEventListener('click', (e) => {
      const pill = e.target.closest('.category-pill');
      if (!pill) return;
      state.currentCategory = pill.dataset.category;
      renderCategories();
      loadProducts();
    });

    // Product add to cart (event delegation)
    els.productsGrid.addEventListener('click', async (e) => {
      const btn = e.target.closest('.product-card__add');
      if (!btn) return;
      const productId = btn.dataset.productId;
      try {
        state.cart = await API.addToCart(productId, 1);
        updateCartBadge();
        renderCartBody();
        renderCartFooter();
        const product = state.products.find(p => p.id === productId);
        toast(`${product.emoji} ${product.name} added to cart`);
      } catch (err) {
        toast('Failed to add item', 'error');
      }
    });

    // Cart toggle
    els.cartToggle.addEventListener('click', () => {
      state.cartOpen ? closeCart() : openCart();
    });

    // Cart close
    els.cartClose.addEventListener('click', closeCart);
    els.cartOverlay.addEventListener('click', closeCart);

    // Cart item interactions (event delegation)
    els.cartBody.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, productId } = btn.dataset;

      try {
        if (action === 'increase') {
          const item = state.cart.items.find(i => i.productId === productId);
          state.cart = await API.updateCartItem(productId, item.quantity + 1);
        } else if (action === 'decrease') {
          const item = state.cart.items.find(i => i.productId === productId);
          if (item.quantity <= 1) {
            state.cart = await API.removeFromCart(productId);
          } else {
            state.cart = await API.updateCartItem(productId, item.quantity - 1);
          }
        } else if (action === 'remove') {
          state.cart = await API.removeFromCart(productId);
          toast('Item removed from cart');
        }
        updateCartBadge();
        renderCartBody();
        renderCartFooter();
      } catch (err) {
        toast('Failed to update cart', 'error');
      }
    });

    // Cart footer interactions (event delegation for dynamic buttons)
    els.cartFooter.addEventListener('click', async (e) => {
      if (e.target.closest('#go-checkout-btn')) {
        closeCart();
        await loadCart();
        renderCheckoutSummary();
        showView('checkout');
      }
      if (e.target.closest('#clear-cart-btn')) {
        try {
          state.cart = await API.clearCart();
          updateCartBadge();
          renderCartBody();
          renderCartFooter();
          toast('Cart cleared');
        } catch (err) {
          toast('Failed to clear cart', 'error');
        }
      }
    });

    // Checkout back
    els.checkoutBackBtn.addEventListener('click', () => {
      showView('products');
    });

    // Admin orders button
    els.adminOrdersBtn.addEventListener('click', async () => {
      await renderAdminOrders();
      showView('admin');
    });

    // Admin back button
    els.adminBackBtn.addEventListener('click', () => {
      showView('products');
    });

    // Refresh orders
    els.refreshOrdersBtn.addEventListener('click', async () => {
      await renderAdminOrders();
      toast('Orders refreshed');
    });

    // Payment option visual toggle
    document.addEventListener('change', (e) => {
      if (e.target.name === 'payment') {
        $$('.payment-option').forEach(opt => opt.classList.remove('payment-option--active'));
        e.target.closest('.payment-option').classList.add('payment-option--active');
      }
    });

    // Checkout form submit
    els.checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const customer = {
        name: $('#cust-name').value.trim(),
        email: $('#cust-email').value.trim(),
        phone: $('#cust-phone').value.trim(),
        address: $('#cust-address').value.trim(),
        city: $('#cust-city').value.trim(),
        state: $('#cust-state').value.trim(),
        zip: $('#cust-zip').value.trim(),
        notes: $('#cust-notes').value.trim()
      };

      // Client-side validation for phone and email
      if (!customer.phone || customer.phone.replace(/\D/g, '').length < 10) {
        toast('Please enter a valid phone number (at least 10 digits)', 'error');
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(customer.email)) {
        toast('Please enter a valid email address', 'error');
        return;
      }

      const submitBtn = $('#place-order-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Placing Order...';

      try {
        const order = await API.placeOrder(customer);
        state.cart = { items: [], subtotal: 0, deliveryFee: 0, total: 0 };
        updateCartBadge();
        renderCartBody();
        renderCartFooter();
        renderConfirmation(order);
        showView('confirmation');
        toast('🎉 Order placed successfully!');
        els.checkoutForm.reset();
      } catch (err) {
        toast(err.message || 'Failed to place order', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="20" height="20"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Place Order
        `;
      }
    });

    // Continue shopping from confirmation (event delegation)
    els.confirmationCard.addEventListener('click', (e) => {
      if (e.target.closest('#continue-shopping-btn')) {
        showView('products');
      }
    });

    // Keyboard: Escape to close cart
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.cartOpen) closeCart();
    });
  }

  /* ============================
     SCROLL HANDLER
     ============================ */
  function handleScroll() {
    const scrolled = window.scrollY > 10;
    els.header.classList.toggle('header--scrolled', scrolled);
  }

  /* ============================
     START
     ============================ */
  document.addEventListener('DOMContentLoaded', init);
})();
