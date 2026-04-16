const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// Update checklist item (toggle complete, edit content)
router.put('/:id', async (req, res) => {
  try {
    const { content, isCompleted } = req.body;
    const data = {};
    if (content !== undefined) data.content = content;
    if (isCompleted !== undefined) data.isCompleted = isCompleted;

    const item = await prisma.checklistItem.update({
      where: { id: req.params.id },
      data
    });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete checklist item
router.delete('/:id', async (req, res) => {
  try {
    await prisma.checklistItem.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
