/**
 * Product routes — GET /api/products
 */
const express = require('express');
const router = express.Router();
const { store } = require('../store');

// GET /api/products — list all, optional ?category= filter & ?search= query
router.get('/', (req, res) => {
  let results = store.products;

  if (req.query.category && req.query.category !== 'all') {
    results = results.filter(p => p.category === req.query.category);
  }

  if (req.query.search) {
    const q = req.query.search.toLowerCase();
    results = results.filter(
      p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, data: results, count: results.length });
});

// GET /api/products/:id — single product
router.get('/:id', (req, res) => {
  const product = store.products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, error: 'Product not found' });
  }
  res.json({ success: true, data: product });
});

module.exports = router;
