# Trello Clone — Project Management Tool

A full-stack Kanban-style project management web application that closely replicates Trello's design and user experience. Built as part of the Scaler SDE Intern Fullstack Assignment.

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16 (React, App Router) |
| **Backend** | Node.js with Express.js |
| **Database** | PostgreSQL (via Prisma ORM) |
| **Drag & Drop** | @hello-pangea/dnd |
| **Styling** | CSS Modules |

## Project Structure

```
Trello/
├── frontend/                 # Next.js frontend
│   ├── app/                  # Next.js App Router pages
│   │   ├── b/[id]/page.js    # Dynamic board page
│   │   └── page.js           # Workspace dashboard
│   ├── components/           # React components (.jsx only)
│   └── styles/               # CSS Modules (.module.css)
│
├── backend/                  # Express.js backend
│   ├── index.js              # Entry point (middleware + route mounting)
│   ├── lib/prisma.js         # Shared Prisma client instance
│   ├── routes/               # Route modules
│   │   ├── boards.js
│   │   ├── cards.js
│   │   ├── checklists.js
│   │   ├── checklistItems.js
│   │   ├── labels.js
│   │   ├── lists.js
│   │   ├── search.js
│   │   └── users.js
│   └── prisma/
│       ├── schema.prisma     # Database schema
│       └── seed.js           # Sample data seeder
```

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL (running on port 5432)

### 1. Database Setup
```bash
# Create the database
createdb trello_clone
```

### 2. Backend Setup
```bash
cd backend
npm install

# Configure the database connection
# Edit .env file with your PostgreSQL credentials:
# DATABASE_URL="postgresql://YOUR_USER@localhost:5432/trello_clone"

# Run migrations
npx prisma migrate dev

# Seed sample data
node prisma/seed.js

# Start the server
node index.js      # Runs on port 3001
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev        # Runs on port 3000
```

### 4. Open the App
Navigate to `http://localhost:3000`

## Core Features Implemented

### Board Management
- Create boards with a title
- View boards with all lists and cards

### Lists Management
- Create, edit, and delete lists
- Drag and drop to reorder lists

### Cards Management
- Create cards with a title
- Edit card title and description
- Delete/archive cards
- Drag and drop cards between lists
- Drag and drop to reorder cards within a list

### Card Details
- Add and remove colored labels
- Set due dates on cards
- Add checklists with items (mark complete/incomplete)
- Assign members to cards

### Search & Filter
- Global search by card title (header search bar)
- Filter cards by keyword, labels, members, and due date (board filter panel)

## Database Schema

8 models with proper relationships:
- **User** — Represents team members
- **Board** — Top-level container with lists
- **List** — Ordered columns within a board
- **Card** — Tasks within lists
- **Label** — Colored tags (many-to-many with cards via CardLabel)
- **CardLabel** — Join table for card-label relationship
- **Checklist** — Task lists within cards
- **ChecklistItem** — Individual items within checklists
- **CardMember** — Join table for card-member assignment

## Assumptions
- No authentication required — a default user is assumed logged in
- Sample data is pre-seeded with 2 users, 1 board, 4 lists, 10 cards, and 6 labels
- The application uses a dark theme matching Trello's current UI
