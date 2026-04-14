/**
 * Order routes — /api/orders
 */
const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { store, recalculateCart } = require('../store');

// POST /api/orders — place an order from the current cart
router.post('/', (req, res) => {
  if (store.cart.items.length === 0) {
    return res.status(400).json({ success: false, error: 'Cart is empty' });
  }

  const { customer } = req.body;
  if (!customer || !customer.name || !customer.email || !customer.phone || !customer.address) {
    return res.status(400).json({
      success: false,
      error: 'Customer name, email, phone, and address are required'
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(customer.email)) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid email address'
    });
  }

  // Validate phone (at least 10 digits)
  const phoneDigits = customer.phone.replace(/\D/g, '');
  if (phoneDigits.length < 10) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid phone number (at least 10 digits)'
    });
  }

  const order = {
    id: 'ORD-' + uuidv4().split('-')[0].toUpperCase(),
    items: [...store.cart.items],
    subtotal: store.cart.subtotal,
    deliveryFee: store.cart.deliveryFee,
    total: store.cart.total,
    customer,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  store.orders.push(order);

  // Clear the cart after placing order
  store.cart.items = [];
  recalculateCart();

  res.status(201).json({ success: true, data: order });
});

// GET /api/orders — list all orders
router.get('/', (_req, res) => {
  res.json({ success: true, data: store.orders, count: store.orders.length });
});

// GET /api/orders/:id — single order
router.get('/:id', (req, res) => {
  const order = store.orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }
  res.json({ success: true, data: order });
});

module.exports = router;
