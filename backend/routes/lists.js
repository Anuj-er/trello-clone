const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// Create list
router.post('/', async (req, res) => {
  try {
    const { title, boardId } = req.body;
    const lastList = await prisma.list.findFirst({
      where: { boardId },
      orderBy: { position: 'desc' }
    });
    const position = lastList ? lastList.position + 1000 : 1000;

    const list = await prisma.list.create({
      data: { title, position, boardId },
      include: { cards: true }
    });
    res.status(201).json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update list title
router.put('/:id', async (req, res) => {
  try {
    const { title } = req.body;
    const list = await prisma.list.update({
      where: { id: req.params.id },
      data: { title }
    });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update list position
router.put('/:id/position', async (req, res) => {
  try {
    const { position } = req.body;
    const list = await prisma.list.update({
      where: { id: req.params.id },
      data: { position }
    });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Archive all active cards in a list
router.post('/:id/archive-cards', async (req, res) => {
  try {
    const result = await prisma.card.updateMany({
      where: {
        listId: req.params.id,
        isArchived: false
      },
      data: {
        isArchived: true
      }
    });
    res.json({ success: true, archivedCount: result.count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unarchive all archived cards in a list
router.post('/:id/unarchive-cards', async (req, res) => {
  try {
    const result = await prisma.card.updateMany({
      where: {
        listId: req.params.id,
        isArchived: true
      },
      data: {
        isArchived: false
      }
    });
    res.json({ success: true, unarchivedCount: result.count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete list
router.delete('/:id', async (req, res) => {
  try {
    await prisma.list.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
