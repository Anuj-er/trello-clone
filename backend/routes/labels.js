const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// Get all labels
router.get('/', async (req, res) => {
  try {
    const labels = await prisma.label.findMany();
    res.json(labels);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create label
router.post('/', async (req, res) => {
  try {
    const { title, color } = req.body;
    const label = await prisma.label.create({ data: { title, color } });
    res.status(201).json(label);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
