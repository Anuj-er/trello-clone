const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

function normalizeDueDate(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value === 'string') {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) {
      return new Date(`${match[1]}T00:00:00.000Z`);
    }
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return new Date(`${parsed.toISOString().slice(0, 10)}T00:00:00.000Z`);
}

const cardIncludes = {
  labels: { include: { label: true } },
  members: { include: { user: true } },
  checklists: { include: { items: true } },
  comments: { include: { user: true }, orderBy: { createdAt: 'desc' } }
};

// Get single card with all details
router.get('/:id', async (req, res) => {
  try {
    const card = await prisma.card.findUnique({
      where: { id: req.params.id },
      include: {
        ...cardIncludes,
        list: { select: { title: true, boardId: true } }
      }
    });
    if (!card) return res.status(404).json({ error: 'Card not found' });
    res.json(card);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create card
router.post('/', async (req, res) => {
  try {
    const { title, listId } = req.body;
    if (!title?.trim()) {
      return res.status(400).json({ error: 'Card title is required' });
    }
    if (!listId) {
      return res.status(400).json({ error: 'listId is required' });
    }

    const lastCard = await prisma.card.findFirst({
      where: { listId, isArchived: false },
      orderBy: { position: 'desc' }
    });
    const position = lastCard ? lastCard.position + 1000 : 1000;

    const card = await prisma.card.create({
      data: { title: title.trim(), listId, position },
      include: cardIncludes
    });
    res.status(201).json(card);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update card (title, description, dueDate, listId, position)
router.put('/:id', async (req, res) => {
  try {
    const { title, description, dueDate, listId, position, isArchived, isCompleted } = req.body;
    const data = {};
    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ error: 'Card title cannot be empty' });
      }
      data.title = title.trim();
    }
    if (description !== undefined) data.description = description;
    if (dueDate !== undefined) {
      const normalizedDueDate = normalizeDueDate(dueDate);
      if (dueDate !== null && dueDate !== '' && !normalizedDueDate) {
        return res.status(400).json({ error: 'Invalid due date' });
      }
      data.dueDate = normalizedDueDate;
    }
    if (listId !== undefined) data.listId = listId;
    if (position !== undefined) data.position = position;
    if (isArchived !== undefined) data.isArchived = Boolean(isArchived);
    if (isCompleted !== undefined) data.isCompleted = Boolean(isCompleted);

    const card = await prisma.card.update({
      where: { id: req.params.id },
      data,
      include: cardIncludes
    });
    res.json(card);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Archive card
router.post('/:id/archive', async (req, res) => {
  try {
    const card = await prisma.card.update({
      where: { id: req.params.id },
      data: { isArchived: true },
      include: cardIncludes
    });
    res.json(card);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unarchive card
router.post('/:id/unarchive', async (req, res) => {
  try {
    const card = await prisma.card.update({
      where: { id: req.params.id },
      data: { isArchived: false },
      include: cardIncludes
    });
    res.json(card);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete card
router.delete('/:id', async (req, res) => {
  try {
    await prisma.card.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Labels on cards ---

// Add label to card
router.post('/:cardId/labels', async (req, res) => {
  try {
    const { labelId } = req.body;
    const cardLabel = await prisma.cardLabel.create({
      data: { cardId: req.params.cardId, labelId }
    });
    res.status(201).json(cardLabel);
  } catch (err) {
    if (err.code === 'P2002') return res.json({ message: 'Label already added' });
    res.status(500).json({ error: err.message });
  }
});

// Remove label from card
router.delete('/:cardId/labels/:labelId', async (req, res) => {
  try {
    await prisma.cardLabel.delete({
      where: {
        cardId_labelId: {
          cardId: req.params.cardId,
          labelId: req.params.labelId
        }
      }
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Members on cards ---

// Assign member to card
router.post('/:cardId/members', async (req, res) => {
  try {
    const { userId } = req.body;
    const member = await prisma.cardMember.create({
      data: { cardId: req.params.cardId, userId },
      include: { user: true }
    });
    res.status(201).json(member);
  } catch (err) {
    if (err.code === 'P2002') return res.json({ message: 'Member already assigned' });
    res.status(500).json({ error: err.message });
  }
});

// Remove member from card
router.delete('/:cardId/members/:userId', async (req, res) => {
  try {
    await prisma.cardMember.delete({
      where: {
        cardId_userId: {
          cardId: req.params.cardId,
          userId: req.params.userId
        }
      }
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Checklists on cards ---

// Add checklist to card
router.post('/:cardId/checklists', async (req, res) => {
  try {
    const { title } = req.body;
    const checklist = await prisma.checklist.create({
      data: { title: title || 'Checklist', cardId: req.params.cardId },
      include: { items: true }
    });
    res.status(201).json(checklist);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
