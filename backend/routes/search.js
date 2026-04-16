const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// Search cards by keyword, labels, members, due date
router.get('/', async (req, res) => {
  try {
    const { q, labels, members, dueDate } = req.query;
    const where = { isArchived: false };

    // Keyword search on title and description
    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } }
      ];
    }

    // Filter by labels (comma-separated label IDs)
    if (labels) {
      const labelIds = labels.split(',');
      where.labels = { some: { labelId: { in: labelIds } } };
    }

    // Filter by members (comma-separated user IDs)
    if (members) {
      const memberIds = members.split(',');
      where.members = { some: { userId: { in: memberIds } } };
    }

    // Filter by due date
    if (dueDate) {
      const now = new Date();
      if (dueDate === 'overdue') {
        where.dueDate = { lt: now };
      } else if (dueDate === 'day') {
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        where.dueDate = { gte: now, lte: tomorrow };
      } else if (dueDate === 'week') {
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        where.dueDate = { gte: now, lte: nextWeek };
      } else if (dueDate === 'month') {
        const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        where.dueDate = { gte: now, lte: nextMonth };
      } else if (dueDate === 'none') {
        where.dueDate = null;
      }
    }

    const cards = await prisma.card.findMany({
      where,
      include: {
        labels: { include: { label: true } },
        members: { include: { user: true } },
        list: { select: { title: true, board: { select: { title: true, id: true } } } }
      },
      orderBy: { updatedAt: 'desc' },
      take: 50
    });

    res.json(cards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
