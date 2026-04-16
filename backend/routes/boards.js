const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

const boardInclude = {
  lists: {
    orderBy: { position: 'asc' },
    include: {
      cards: {
        where: { isArchived: false },
        orderBy: { position: 'asc' },
        include: {
          labels: { include: { label: true } },
          members: { include: { user: true } },
          checklists: { include: { items: true } }
        }
      }
    }
  }
};

// Get all boards (with nested lists/cards)
router.get('/', async (req, res) => {
  try {
    const boards = await prisma.board.findMany({
      include: boardInclude
    });
    res.json(boards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single board
router.get('/:id', async (req, res) => {
  try {
    const board = await prisma.board.findUnique({
      where: { id: req.params.id },
      include: boardInclude
    });
    if (!board) return res.status(404).json({ error: 'Board not found' });
    res.json(board);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get archived cards for a board
router.get('/:id/archived-cards', async (req, res) => {
  try {
    const cards = await prisma.card.findMany({
      where: {
        isArchived: true,
        list: {
          boardId: req.params.id
        }
      },
      include: {
        labels: { include: { label: true } },
        members: { include: { user: true } },
        checklists: { include: { items: true } },
        list: { select: { id: true, title: true, position: true } }
      },
      orderBy: [
        { list: { position: 'asc' } },
        { updatedAt: 'desc' }
      ]
    });

    res.json(cards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create board
router.post('/', async (req, res) => {
  try {
    const { title, bgColor, bgImage, userId } = req.body;
    const board = await prisma.board.create({
      data: { title, bgColor, bgImage, userId }
    });
    res.status(201).json(board);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update board
router.put('/:id', async (req, res) => {
  try {
    const { title, bgColor, bgImage } = req.body;
    const board = await prisma.board.update({
      where: { id: req.params.id },
      data: { title, bgColor, bgImage }
    });
    res.json(board);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete board
router.delete('/:id', async (req, res) => {
  try {
    await prisma.board.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
