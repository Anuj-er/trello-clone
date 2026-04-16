const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// Get comments for a card
router.get('/card/:cardId', async (req, res) => {
  try {
    const comments = await prisma.comment.findMany({
      where: { cardId: req.params.cardId },
      include: { user: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create comment
router.post('/', async (req, res) => {
  try {
    const { content, cardId, userId } = req.body;
    const comment = await prisma.comment.create({
      data: { content, cardId, userId },
      include: { user: true }
    });
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update comment
router.put('/:id', async (req, res) => {
  try {
    const { content } = req.body;
    const comment = await prisma.comment.update({
      where: { id: req.params.id },
      data: { content },
      include: { user: true }
    });
    res.json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete comment
router.delete('/:id', async (req, res) => {
  try {
    await prisma.comment.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
