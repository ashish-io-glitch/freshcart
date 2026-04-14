/**
 * In-memory data store for the FreshCart application.
 * Holds products, cart, and orders in memory (resets on restart).
 */

const fs = require('fs');
const path = require('path');

// Load seed products
const productsData = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'products.json'), 'utf-8')
);

const store = {
  products: productsData,

  cart: {
    items: [],
    subtotal: 0,
    deliveryFee: 0,
    total: 0
  },

  orders: []
};

/**
 * Recalculate cart totals based on current items
 */
function recalculateCart() {
  store.cart.subtotal = store.cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  store.cart.subtotal = Math.round(store.cart.subtotal * 100) / 100;
  store.cart.deliveryFee = store.cart.items.length > 0 ? 3.99 : 0;
  store.cart.total = Math.round((store.cart.subtotal + store.cart.deliveryFee) * 100) / 100;
}

module.exports = { store, recalculateCart };
