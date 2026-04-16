<div align="center">

# Trello Clone

<p>
  <strong>A modern full-stack Trello-inspired Kanban application built with Next.js, Express, Prisma, and PostgreSQL.</strong>
</p>

<p>
  Designed as a polished Scaler SDE Intern full-stack submission with drag-and-drop workflows, multi-board support, rich card details, comments, filters, and Trello-style visual theming.
</p>

<p>
  <a href="https://github.com/Anuj-er/trello-clone">
    <img src="https://img.shields.io/badge/Repository-GitHub-181717?style=for-the-badge&logo=github" alt="Repository"/>
  </a>
  <a href="https://trello-clone-production-f43a.up.railway.app/">
    <img src="https://img.shields.io/badge/Backend%20API-Railway-0B0D0E?style=for-the-badge&logo=railway&logoColor=white" alt="Backend API"/>
  </a>
  <a href="mailto:anuj1699.be23@chitkara.edu.in">
    <img src="https://img.shields.io/badge/Contact-Email-EA4335?style=for-the-badge&logo=gmail&logoColor=white" alt="Email"/>
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Author-Anuj%20Kumar-0052CC?style=flat-square" alt="Author"/>
  <img src="https://img.shields.io/badge/Core%20Features-Implemented-22C55E?style=flat-square" alt="Core Features"/>
  <img src="https://img.shields.io/badge/Bonus%20Coverage-Strong-7C3AED?style=flat-square" alt="Bonus Coverage"/>
  <img src="https://img.shields.io/badge/Frontend-Next.js%2016-black?style=flat-square&logo=nextdotjs" alt="Next.js"/>
  <img src="https://img.shields.io/badge/Backend-Express.js-111827?style=flat-square&logo=express" alt="Express"/>
  <img src="https://img.shields.io/badge/Database-PostgreSQL-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
</p>

</div>

---

## Overview

This project recreates the Trello experience with a strong focus on **visual workflow management**, **smooth drag-and-drop interactions**, and **rich card-level task management**. It is structured as a clean monorepo with a Next.js frontend, an Express REST API, and a PostgreSQL database managed through Prisma.

What already works well:

- Board, list, and card CRUD
- Drag-and-drop list and card reordering
- Labels, due dates, members, and checklists
- Global search and board-level filters
- Comments on cards
- Multiple boards and board theme customization
- Mobile-aware layouts for the major screens

## Quick Access

<table>
  <tr>
    <td><strong>Repository</strong></td>
    <td><a href="https://github.com/Anuj-er/trello-clone">github.com/Anuj-er/trello-clone</a></td>
  </tr>
  <tr>
    <td><strong>Backend API</strong></td>
    <td><a href="https://trello-clone-production-f43a.up.railway.app/">trello-clone-production-f43a.up.railway.app</a></td>
  </tr>
  <tr>
    <td><strong>Author</strong></td>
    <td>Anuj Kumar</td>
  </tr>
  <tr>
    <td><strong>Email</strong></td>
    <td><a href="mailto:anuj1699.be23@chitkara.edu.in">anuj1699.be23@chitkara.edu.in</a></td>
  </tr>
</table>

## Tech Stack

<div align="center">
  <img src="https://skillicons.dev/icons?i=nextjs,react,nodejs,express,postgres,prisma,css" alt="Tech Stack Icons" />
</div>

<br />

| Layer | Stack |
|---|---|
| Frontend | Next.js 16, React 19, App Router |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Drag & Drop | `@hello-pangea/dnd` |
| Styling | CSS Modules |
| API Style | REST |
| Deployment | Railway-hosted backend API |

## Project Snapshot

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>Boards & Workflow</h3>
      <p>Create multiple boards, manage ordered lists, move cards across columns, and keep the workflow visual and Trello-like.</p>
    </td>
    <td width="33%" valign="top">
      <h3>Rich Card Details</h3>
      <p>Cards support labels, due dates, members, checklists, descriptions, comments, archive flow, and completion state.</p>
    </td>
    <td width="33%" valign="top">
      <h3>Clean Full-Stack Design</h3>
      <p>The repo is split into a Next.js client and Express API with Prisma-backed persistence and production-friendly structure.</p>
    </td>
  </tr>
</table>

## Feature Status

| Feature | Status | Notes |
|---|---|---|
| Board management | ✅ Implemented | Create, view, update, and delete boards |
| Lists management | ✅ Implemented | Create, edit, delete, reorder lists |
| Cards management | ✅ Implemented | Create, edit, archive, delete, move, reorder cards |
| Card details | ✅ Implemented | Labels, due dates, members, checklists, descriptions |
| Search & filtering | ✅ Implemented | Keyword, labels, members, due-date filters |
| Multiple boards | ✅ Implemented | Supported from the workspace dashboard |
| Comments on cards | ✅ Implemented | Create, edit, and delete comments |
| Board background customization | ✅ Implemented | Preset colors and gradient themes |
| Responsive design | ✅ Implemented | Major screens adapted for smaller viewports |
| File attachments | ❌ Not included | No upload pipeline or attachment model yet |
| Activity log beyond comments | 🟡 Partial | Comments exist, but no complete event timeline |
| Card covers | ❌ Not included | No card-cover model or UI flow yet |

## System Overview

### Repository Structure

```mermaid
flowchart TD
  A["trello-clone"] --> B["frontend/"]
  A --> C["backend/"]
  A --> D["OrignalSite_Trello_Screenshots/"]

  B --> B1["app/"]
  B --> B2["components/"]
  B --> B3["styles/"]
  B --> B4["lib/"]

  C --> C1["index.js"]
  C --> C2["routes/"]
  C --> C3["prisma/"]
  C --> C4["lib/"]

  C3 --> C31["schema.prisma"]
  C3 --> C32["migrations/"]
  C3 --> C33["seed.js"]
```

### Architecture & Data Flow

```mermaid
flowchart LR
  U["User Browser"] --> F["Next.js Frontend"]
  F -->|REST API requests| A["Express.js Backend"]
  A --> P["Prisma ORM"]
  P --> D["PostgreSQL"]
  A --> R["Railway Deployment"]
```

## Setup

<details open>
<summary><strong>Prerequisites</strong></summary>

<br />

- Node.js 18+
- PostgreSQL running locally on port `5432`
- `npm`

</details>

<details open>
<summary><strong>1. Clone the Repository</strong></summary>

<br />

```bash
git clone https://github.com/Anuj-er/trello-clone.git
cd trello-clone
```

</details>

<details open>
<summary><strong>2. Backend Setup</strong></summary>

<br />

```bash
cd backend
npm install
```

Create or update `backend/.env`:

```env
DATABASE_URL="postgresql://YOUR_USER@localhost:5432/trello_clone"
```

Run database setup:

```bash
npx prisma migrate dev
node prisma/seed.js
```

Start the backend:

```bash
npm start
```

Backend runs on `http://localhost:3001`

</details>

<details open>
<summary><strong>3. Frontend Setup</strong></summary>

<br />

```bash
cd frontend
npm install
```

Create or update `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

Start the frontend:

```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

</details>

## Environment Variables

| File | Variable | Purpose |
|---|---|---|
| `backend/.env` | `DATABASE_URL` | Prisma/PostgreSQL connection string |
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` | Local frontend API target |
| `frontend/.env.production` | `NEXT_PUBLIC_API_URL` | Production API target pointing to Railway |

## Domain Model

The schema follows a Trello-style relational design:

- **User**: workspace member, assignee, and comment author
- **Board**: top-level workspace canvas
- **List**: ordered lane inside a board
- **Card**: task item with description, due date, archive/completion state
- **Label / CardLabel**: many-to-many tagging system
- **Checklist / ChecklistItem**: nested task breakdown inside cards
- **CardMember**: many-to-many assignment between cards and users
- **Comment**: discussion thread attached to cards

## Codebase Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Frontend</h3>
      <ul>
        <li>App Router based page structure</li>
        <li>Reusable component-driven UI</li>
        <li>Board-level filters and search</li>
        <li>Interactive card modal for task management</li>
        <li>Responsive board/dashboard/modal behavior</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>Backend</h3>
      <ul>
        <li>Modular Express route structure</li>
        <li>Prisma-powered relational schema</li>
        <li>Board/list/card CRUD APIs</li>
        <li>Comment, checklist, label, and member endpoints</li>
        <li>Simple deployment-friendly REST architecture</li>
      </ul>
    </td>
  </tr>
</table>

## Deployment Notes

The production backend is deployed on Railway:

- <a href="https://trello-clone-production-f43a.up.railway.app/">https://trello-clone-production-f43a.up.railway.app/</a>

The frontend is configured through `NEXT_PUBLIC_API_URL`, which allows local development and production API targets to be swapped without changing application code.

## Known Gaps / Future Work

- Add **file attachments** with storage and upload flow
- Add a full **activity log** beyond comments
- Add **card covers**
- Continue **responsive polish** for edge-case screen sizes and interaction details

## Author

<div align="center">
  <strong>Anuj Kumar</strong>
  <br />
  <a href="mailto:anuj1699.be23@chitkara.edu.in">anuj1699.be23@chitkara.edu.in</a>
  <br /><br />
  <a href="https://github.com/Anuj-er/trello-clone">
    <img src="https://img.shields.io/badge/View%20the%20Repository-GitHub-181717?style=for-the-badge&logo=github" alt="View Repository"/>
  </a>
</div>
