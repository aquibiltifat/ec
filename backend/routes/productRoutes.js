// routes/productRoutes.js
const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

// GET /api/products -> all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (err) {
    console.error('Error fetching products:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/products/seed -> add sample products
router.get('/seed', async (req, res) => {
  try {
    await Product.deleteMany({});

    const sampleProducts = [
      {
        name: 'Blue T-shirt',
        price: 499,
        image: 'https://via.placeholder.com/200x200?text=Blue+T-shirt',
        description: 'Comfortable cotton T-shirt.',
      },
      {
        name: 'Black Jeans',
        price: 999,
        image: 'https://via.placeholder.com/200x200?text=Black+Jeans',
        description: 'Slim fit denim jeans.',
      },
      {
        name: 'Sports Shoes',
        price: 1499,
        image: 'https://via.placeholder.com/200x200?text=Sports+Shoes',
        description: 'Perfect for running and workouts.',
      },
    ];

    const created = await Product.insertMany(sampleProducts);
    res.json({ message: 'Sample products added', products: created });
  } catch (err) {
    console.error('Error seeding products:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
