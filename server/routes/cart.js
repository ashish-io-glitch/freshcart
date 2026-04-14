/**
 * Cart routes — /api/cart
 */
const express = require('express');
const router = express.Router();
const { store, recalculateCart } = require('../store');

// GET /api/cart — current cart
router.get('/', (_req, res) => {
  res.json({ success: true, data: store.cart });
});

// POST /api/cart — add item { productId, quantity }
router.post('/', (req, res) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    return res.status(400).json({ success: false, error: 'productId is required' });
  }

  const product = store.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ success: false, error: 'Product not found' });
  }

  // Check if already in cart
  const existing = store.cart.items.find(i => i.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    store.cart.items.push({
      productId: product.id,
      name: product.name,
      emoji: product.emoji,
      price: product.price,
      unit: product.unit,
      quantity
    });
  }

  recalculateCart();
  res.json({ success: true, data: store.cart });
});

// PUT /api/cart/:productId — update quantity { quantity }
router.put('/:productId', (req, res) => {
  const { quantity } = req.body;
  const item = store.cart.items.find(i => i.productId === req.params.productId);

  if (!item) {
    return res.status(404).json({ success: false, error: 'Item not in cart' });
  }

  if (quantity <= 0) {
    // Remove item
    store.cart.items = store.cart.items.filter(i => i.productId !== req.params.productId);
  } else {
    item.quantity = quantity;
  }

  recalculateCart();
  res.json({ success: true, data: store.cart });
});

// DELETE /api/cart/:productId — remove specific item
router.delete('/:productId', (req, res) => {
  store.cart.items = store.cart.items.filter(i => i.productId !== req.params.productId);
  recalculateCart();
  res.json({ success: true, data: store.cart });
});

// DELETE /api/cart — clear entire cart
router.delete('/', (_req, res) => {
  store.cart.items = [];
  recalculateCart();
  res.json({ success: true, data: store.cart });
});

module.exports = router;
