const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// Delete checklist
router.delete('/:id', async (req, res) => {
  try {
    await prisma.checklist.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add item to checklist
router.post('/:checklistId/items', async (req, res) => {
  try {
    const { content } = req.body;
    const item = await prisma.checklistItem.create({
      data: { content, checklistId: req.params.checklistId }
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
