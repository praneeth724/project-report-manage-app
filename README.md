# TeamPulse — Weekly Report Generator & Team Dashboard

A full-stack web application where **team members** submit structured weekly work reports and **managers** view and analyze those reports across the whole team through a consolidated dashboard.

Built for the SE Internship Technical Assignment.

![Stack](https://img.shields.io/badge/Next.js-15-black) ![Stack](https://img.shields.io/badge/Express-4-green) ![Stack](https://img.shields.io/badge/MySQL-8-blue) ![Stack](https://img.shields.io/badge/Prisma-6-2D3748) ![Stack](https://img.shields.io/badge/Tailwind-4-38bdf8)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Recharts |
| Backend | Node.js · Express · Zod validation · JWT auth (bcrypt password hashing) |
| Database | MySQL 8 · Prisma ORM |
| AI (bonus) | Anthropic Claude via `@anthropic-ai/sdk` (context-grounded chat assistant) |

## Features

**Authentication & roles**
- Register / login / logout with JWT (7-day expiry) and bcrypt-hashed passwords
- Two roles: `MEMBER` (own reports) and `MANAGER` (team-wide access); role chosen at signup, changeable later by a manager
- Role-based access control enforced by backend middleware on every protected endpoint

**Personal weekly report page (member)**
- Fixed, identical report structure for everyone: week range, project/category, tasks completed, tasks planned, blockers, hours worked (optional), notes/links (optional)
- Create → save draft → submit workflow; edit before or after submission; one report per user per week (DB-enforced)
- Report history organized by week with draft / submitted / late badges

**Team dashboard (manager)**
- All team reports for a selected week, with filters by member, project/category, and date range
- Submission status tracking per member: **Submitted / Pending / Late** (late = submitted after the week's Sunday deadline, or missing once the deadline passed)
- Summary metrics: reports submitted this week, compliance rate, open blockers
- Charts (Recharts): tasks-completed trend (8 weeks), submission status donut, workload by project, recent activity feed

**Projects / categories**
- Manager CRUD for projects (name, description, color) + optional member assignment
- Deleting a project used by reports is blocked with a friendly error

**AI chat assistant (good-to-have, implemented)**
- Floating chat widget on the manager dashboard
- Answers grounded in the last 4 weeks of submitted reports (context-stuffed system prompt — lightweight RAG)
- Gracefully disabled when no API key is configured

## Repository Structure

```
├── backend/                  # Express REST API
│   ├── prisma/
│   │   ├── schema.prisma     # DB schema (User, Project, ProjectMember, Report)
│   │   └── seed.js           # Demo data: 1 manager, 4 members, 4 projects, ~6 weeks of reports
│   └── src/
│       ├── config/           # env + prisma client
│       ├── middleware/       # auth (JWT + roles), validation, error handling
│       ├── validations/      # zod schemas per resource
│       ├── controllers/      # thin HTTP handlers
│       ├── services/         # business logic
│       ├── routes/           # route definitions + RBAC per route
│       └── utils/            # week/date helpers, JWT, ApiError
├── frontend/                 # Next.js app
│   └── src/
│       ├── app/              # pages: login, register, reports, dashboard, projects, team
│       ├── components/       # ui/ · layout/ · reports/ · dashboard/ · assistant/
│       └── lib/              # api client, auth context, types, date helpers
└── docs/
    ├── ER-DIAGRAM.md         # Mermaid ERD + dbdiagram.io DBML source
    └── TeamPulse.postman_collection.json
```

## Setup Instructions

### Prerequisites

- Node.js ≥ 18.18
- MySQL 8 running locally (XAMPP / MySQL Installer / Docker all work)

### 1. Database

Create an empty database (tables are created by Prisma):

```sql
CREATE DATABASE teampulse;
```

> Docker alternative: `docker run --name teampulse-mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=teampulse -p 3306:3306 -d mysql:8`

### 2. Backend

```bash
cd backend
npm install

# configure environment
copy .env.example .env        # (cp on macOS/Linux)
# edit .env -> set DATABASE_URL to your MySQL credentials, e.g.
#   DATABASE_URL="mysql://root:root@localhost:3306/teampulse"
# and set a random JWT_SECRET

# create tables + seed demo data
npx prisma migrate dev --name init
npm run db:seed

# start the API (http://localhost:4000)
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install

copy .env.example .env.local  # optional - defaults to http://localhost:4000/api

# start the app (http://localhost:3000)
npm run dev
```

### 4. Sign in

| Role | Email | Password |
|---|---|---|
| Manager | `manager@teampulse.dev` | `Password123!` |
| Member | `kavindu@teampulse.dev` | `Password123!` |
| Member | `sahan@teampulse.dev` | `Password123!` |

(Or register a fresh account — the role is selectable at signup.)

### 5. AI assistant (optional)

Add an Anthropic API key to `backend/.env`:

```env
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-opus-4-8
```

Restart the backend; the chat widget on the manager dashboard becomes live.

## REST API Overview

Full collection with examples: [`docs/TeamPulse.postman_collection.json`](docs/TeamPulse.postman_collection.json) (import into Postman; login requests auto-save the token).

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register (role selectable) |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | Authenticated | Current user |
| GET | `/api/reports/my` | Authenticated | Own report history by week |
| POST | `/api/reports` | Authenticated | Create weekly report (draft) |
| GET/PUT/DELETE | `/api/reports/:id` | Owner (GET also manager) | Read / edit / delete a report |
| POST | `/api/reports/:id/submit` | Owner | Submit a report |
| GET | `/api/projects` | Authenticated | List projects |
| POST/PUT/DELETE | `/api/projects/:id` | **Manager** | Manage projects |
| PUT | `/api/projects/:id/members` | **Manager** | Assign members to a project |
| GET | `/api/team/reports` | **Manager** | Team reports — filters: `week`, `from`, `to`, `userId`, `projectId`, `status` |
| GET | `/api/team/status` | **Manager** | Submitted / pending / late per member |
| GET | `/api/team/dashboard/overview` | **Manager** | Metrics + charts data + activity feed |
| GET | `/api/team/dashboard/trend` | **Manager** | Tasks-completed trend (`weeks` param) |
| GET | `/api/users` | **Manager** | List users |
| PATCH | `/api/users/:id/role` | **Manager** | Change a user's role |
| POST | `/api/assistant/chat` | **Manager** | AI chat grounded in report data |

Validation errors return `400` with field-level details; auth failures `401`; role violations `403`; conflicts (duplicate week report, project in use) `409`.

## Design Decisions

- **One report per user per week** — enforced with a `@@unique(userId, weekStart)` constraint; the server snaps any date to that week's Monday so the constraint is reliable.
- **Derived submission status** — `SUBMITTED / PENDING / LATE` is computed from `submittedAt` vs the week's Sunday-23:59 deadline instead of being stored, so it can never go stale.
- **Editable after submission** — members can fix mistakes after submitting; the original `submittedAt` timestamp is kept for late-tracking honesty.
- **Tasks as newline lists** — "one task per line" keeps the form simple while letting the API count tasks for the trend chart.
- **Controller → service split** — controllers only translate HTTP; all business rules live in services, keeping them unit-testable.

## ER Diagram

See [`docs/ER-DIAGRAM.md`](docs/ER-DIAGRAM.md) — includes a GitHub-rendered Mermaid diagram and the dbdiagram.io source for generating a shareable diagram link.

## AI Assistant — Approach & Privacy

- **Approach:** direct Messages API call with the last 4 weeks of submitted reports serialized into the system prompt (context-stuffing / lightweight RAG). Multi-turn history (last 10 messages) is passed back for follow-up questions.
- **Prompt design:** the system prompt pins the assistant to the provided data ("never invent reports or numbers"), includes today's date and the Monday–Sunday week convention, and asks for concise, named, per-week answers.
- **Data privacy:** only report content already visible to managers is sent to the LLM; no credentials, emails, or IDs. The endpoint is manager-only and the feature is fully disabled unless an API key is configured.
