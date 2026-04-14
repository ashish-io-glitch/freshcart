/**
 * FreshCart — API Communication Layer
 * Thin wrapper around fetch for all backend endpoints.
 */
const API = (() => {
  const BASE = '/api';

  async function request(path, options = {}) {
    const res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Request failed');
    return json.data;
  }

  return {
    // Products
    getProducts(category, search) {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.set('category', category);
      if (search) params.set('search', search);
      const qs = params.toString();
      return request(`/products${qs ? '?' + qs : ''}`);
    },

    getProduct(id) {
      return request(`/products/${id}`);
    },

    // Cart
    getCart() {
      return request('/cart');
    },

    addToCart(productId, quantity = 1) {
      return request('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity })
      });
    },

    updateCartItem(productId, quantity) {
      return request(`/cart/${productId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity })
      });
    },

    removeFromCart(productId) {
      return request(`/cart/${productId}`, { method: 'DELETE' });
    },

    clearCart() {
      return request('/cart', { method: 'DELETE' });
    },

    // Orders
    placeOrder(customer) {
      return request('/orders', {
        method: 'POST',
        body: JSON.stringify({ customer })
      });
    },

    getOrders() {
      return request('/orders');
    }
  };
})();
