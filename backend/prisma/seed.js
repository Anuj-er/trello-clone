const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database...');
  await prisma.comment.deleteMany();
  await prisma.checklistItem.deleteMany();
  await prisma.checklist.deleteMany();
  await prisma.cardLabel.deleteMany();
  await prisma.cardMember.deleteMany();
  await prisma.card.deleteMany();
  await prisma.list.deleteMany();
  await prisma.label.deleteMany();
  await prisma.board.deleteMany();
  await prisma.user.deleteMany();

  console.log('Seeding database...');

  // ── Users ──
  const user1 = await prisma.user.create({
    data: {
      name: 'Anuj Kumar',
      email: 'anujkumar142000@gmail.com',
      avatarUrl: 'https://ui-avatars.com/api/?name=AK&background=e2b203&color=1d2125&size=32&bold=true',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Demo User',
      email: 'demo@trello-clone.local',
      avatarUrl: 'https://ui-avatars.com/api/?name=DU&background=579dff&color=fff&size=32&bold=true',
    },
  });

  // ── Labels ──
  const labelGreen = await prisma.label.create({ data: { title: '', color: '#4bce97' } });
  const labelYellow = await prisma.label.create({ data: { title: '', color: '#e2b203' } });
  const labelOrange = await prisma.label.create({ data: { title: '', color: '#faa53d' } });
  const labelRed = await prisma.label.create({ data: { title: '', color: '#f87168' } });
  const labelPurple = await prisma.label.create({ data: { title: '', color: '#9f8fef' } });
  const labelBlue = await prisma.label.create({ data: { title: '', color: '#579dff' } });

  // ── Board ──
  const board = await prisma.board.create({
    data: {
      title: 'My Trello board',
      bgColor: '#594175',
      userId: user1.id,
    },
  });

  // ── Lists ──
  const listStarter = await prisma.list.create({
    data: { title: 'Trello Starter Guide', position: 1000, boardId: board.id },
  });
  const listToday = await prisma.list.create({
    data: { title: 'Today', position: 2000, boardId: board.id },
  });
  const listWeek = await prisma.list.create({
    data: { title: 'This Week', position: 3000, boardId: board.id },
  });
  const listLater = await prisma.list.create({
    data: { title: 'Later', position: 4000, boardId: board.id },
  });

  // ── Cards in "Trello Starter Guide" ──
  const card1 = await prisma.card.create({
    data: {
      title: 'New to Trello? Start here',
      description: 'Welcome to Trello! This card will help you get started with the basic features of Trello boards, lists, and cards.',
      position: 1000,
      listId: listStarter.id,
      labels: { create: [{ labelId: labelGreen.id }, { labelId: labelBlue.id }] },
      members: { create: [{ userId: user1.id }] },
    },
  });

  await prisma.card.create({
    data: {
      title: 'Capture from email, Slack, and Teams',
      description: 'Connect your favorite tools to automatically create cards from emails, Slack messages, and Teams conversations.',
      position: 2000,
      listId: listStarter.id,
      dueDate: new Date(new Date().setDate(new Date().getDate() + 5)),
      labels: { create: [{ labelId: labelPurple.id }] },
      members: { create: [{ userId: user1.id }, { userId: user2.id }] },
    },
  });

  await prisma.card.create({
    data: {
      title: 'Explore Power-Ups',
      description: 'Power-Ups bring your favorite apps right into Trello. Connect Slack, Google Drive, and more.',
      position: 3000,
      listId: listStarter.id,
      labels: { create: [{ labelId: labelOrange.id }] },
    },
  });

  // ── Cards in "Today" ──
  const card4 = await prisma.card.create({
    data: {
      title: 'Setup project repository',
      description: 'Initialize Git repo, setup Next.js frontend and Express backend with Prisma.',
      position: 1000,
      listId: listToday.id,
      dueDate: new Date(),
      labels: { create: [{ labelId: labelYellow.id }, { labelId: labelGreen.id }] },
      members: { create: [{ userId: user1.id }] },
    },
  });

  await prisma.card.create({
    data: {
      title: 'Design database schema',
      description: 'Create Prisma schema for boards, lists, cards, labels, checklists, and members.',
      position: 2000,
      listId: listToday.id,
      dueDate: new Date(new Date().setDate(new Date().getDate() - 1)),
      labels: { create: [{ labelId: labelRed.id }] },
      members: { create: [{ userId: user2.id }] },
    },
  });

  await prisma.card.create({
    data: {
      title: 'Implement drag and drop',
      description: 'Add drag-and-drop for cards and lists using @hello-pangea/dnd.',
      position: 3000,
      listId: listToday.id,
      labels: { create: [{ labelId: labelBlue.id }] },
    },
  });

  // ── Cards in "This Week" ──
  const card7 = await prisma.card.create({
    data: {
      title: 'Build card detail modal',
      description: 'Create a full-featured card modal with description editor, labels, checklists, due dates, and member assignment.',
      position: 1000,
      listId: listWeek.id,
      dueDate: new Date(new Date().setDate(new Date().getDate() + 3)),
      labels: { create: [{ labelId: labelGreen.id }, { labelId: labelPurple.id }] },
      members: { create: [{ userId: user1.id }] },
    },
  });

  await prisma.card.create({
    data: {
      title: 'Add search and filter',
      description: 'Implement search by card title and filter by labels, members, and due dates.',
      position: 2000,
      listId: listWeek.id,
      labels: { create: [{ labelId: labelYellow.id }] },
    },
  });

  // ── Cards in "Later" ──
  await prisma.card.create({
    data: {
      title: 'Deploy to production',
      description: 'Deploy frontend to Vercel and backend to Railway/Render.',
      position: 1000,
      listId: listLater.id,
      dueDate: new Date(new Date().setDate(new Date().getDate() + 14)),
      labels: { create: [{ labelId: labelOrange.id }, { labelId: labelRed.id }] },
    },
  });

  await prisma.card.create({
    data: {
      title: 'Add responsive design',
      description: 'Ensure the application works on mobile, tablet, and desktop viewports.',
      position: 2000,
      listId: listLater.id,
      labels: { create: [{ labelId: labelGreen.id }] },
    },
  });

  // ── Checklists ──
  await prisma.checklist.create({
    data: {
      title: 'Getting Started',
      cardId: card1.id,
      items: {
        create: [
          { content: 'Create your first board', isCompleted: true },
          { content: 'Add lists to organize tasks', isCompleted: true },
          { content: 'Create cards for individual tasks', isCompleted: false },
          { content: 'Try dragging cards between lists', isCompleted: false },
        ],
      },
    },
  });

  await prisma.checklist.create({
    data: {
      title: 'Project Setup Tasks',
      cardId: card4.id,
      items: {
        create: [
          { content: 'Initialize Next.js project', isCompleted: true },
          { content: 'Setup Express backend', isCompleted: true },
          { content: 'Configure Prisma with SQLite', isCompleted: true },
          { content: 'Seed sample data', isCompleted: false },
          { content: 'Test API endpoints', isCompleted: false },
        ],
      },
    },
  });

  await prisma.checklist.create({
    data: {
      title: 'Modal Features',
      cardId: card7.id,
      items: {
        create: [
          { content: 'Description editor', isCompleted: false },
          { content: 'Label management', isCompleted: false },
          { content: 'Checklist CRUD', isCompleted: false },
          { content: 'Due date picker', isCompleted: false },
          { content: 'Member assignment', isCompleted: false },
        ],
      },
    },
  });

  await prisma.comment.createMany({
    data: [
      {
        content: 'Started shaping the UI to match Trello more closely.',
        cardId: card4.id,
        userId: user1.id,
      },
      {
        content: 'Checklist and comments CRUD are next on the list.',
        cardId: card7.id,
        userId: user2.id,
      },
    ],
  });

  console.log('Seeding completed successfully!');
  console.log(`Created: 2 users, 1 board, 4 lists, 10 cards, 6 labels, 3 checklists, 2 comments`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
