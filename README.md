# Flowcrest CRM

A full-stack, role-based Sales & Support CRM — built with **NestJS + TypeORM + sql.js**
on the backend and **React + Vite + Tailwind + Framer Motion** on the frontend.

No Docker, no Postgres, no Redis — everything runs locally with a single `.sqlite`
file, so it works out of the box on Windows without any native build tools.

---

## ✨ Features

- **3 roles**: Admin, Sales Executive, Support Executive — each with their own
  sidebar, permissions, and pages, enforced both in the UI and on the API.
- **Dashboard** — total customers, leads, deals won, revenue, open tickets,
  monthly revenue chart, lead-status chart, and a live recent-activity feed.
- **Customers** — full CRUD, search, status (New / Interested / Not Interested /
  Converted), priority (🔴/🟡/🟢), notes, assignment to a sales executive.
- **Pipeline** — drag-and-drop Kanban board (New Lead → Contacted → Proposal Sent
  → Negotiation → Won / Lost) with deal value, priority, notes timeline.
- **Support Tickets** — create, assign, and move through Open → In Progress →
  Resolved → Closed.
- **Employees** (Admin only) — add/edit/remove Admin, Sales, and Support accounts.
- **Reports** (Admin only) — revenue, deals won/lost, tickets closed, monthly
  trend chart, and **Export to CSV / Excel**.
- **Profile** — update your details, upload a profile picture, change password.
- **Dark / Light theme toggle**, smooth page and card animations, and a signature
  neon "rim-glow" accent used throughout the UI.

---

## 🗂 Project structure

```
flowcrest-crm/
├── backend/     NestJS API (auth, customers, pipeline, tickets, reports...)
└── frontend/    React + Vite SPA
```

---

## 🚀 Getting started

You'll need **Node.js 18+** installed. That's it — no database server required.

### 1. Backend

```bash
cd backend
npm install
npm run seed     # creates 3 demo accounts + sample customers/leads/tickets
npm run start:dev
```

The API runs at `http://localhost:3000/api`. A `flowcrest.sqlite` file will
appear in the `backend/` folder — that's your entire database.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### 3. Log in

Click **"Show demo credentials"** on the login screen, or use:

| Role               | Email                     | Password     |
|--------------------|---------------------------|---------------|
| Admin              | admin@flowcrest.com       | Admin@123     |
| Sales Executive    | sales@flowcrest.com       | Sales@123     |
| Support Executive  | support@flowcrest.com     | Support@123   |

---

## 🔐 Role access

| Page             | Admin | Sales | Support       |
|------------------|:-----:|:-----:|:--------------:|
| Dashboard        | ✅    | ✅    | ✅              |
| Customers        | ✅    | ✅    | ✅ (view only)  |
| Pipeline         | ✅    | ✅    | —               |
| Support Tickets  | ✅    | —     | ✅              |
| Employees        | ✅    | —     | —               |
| Reports          | ✅    | —     | —               |
| Profile          | ✅    | ✅    | ✅              |

These rules are enforced **twice** — once in the React router (so users never
see pages they can't use) and again in the NestJS guards (so the API rejects
the request even if someone calls it directly).

---

## 🛠 Tech stack

**Backend:** NestJS 10, TypeORM, sql.js (pure-JS SQLite), JWT auth (Passport),
bcryptjs, class-validator, ExcelJS (for `.xlsx` export).

**Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Framer Motion,
Recharts (charts), @hello-pangea/dnd (Kanban drag-and-drop), React Router,
React Hot Toast, Lucide icons.

---

## 📦 Building for production

```bash
# Backend
cd backend && npm run build && npm run start:prod

# Frontend
cd frontend && npm run build   # outputs to frontend/dist — deploy as static files
```

Remember to set `FRONTEND_URL` in `backend/.env` to your deployed frontend URL
(for CORS), and `VITE_API_URL` in `frontend/.env` to your deployed API URL.

---

## 📝 Notes

- The `sql.js` database is a single file (`backend/flowcrest.sqlite`) — back it
  up by copying that file. Delete it and re-run `npm run seed` to start fresh.
- `synchronize: true` is enabled for local development convenience — it
  auto-creates tables from the entities. Turn this off and use migrations
  before deploying with real data you care about.
- Profile pictures are stored as base64 data URLs directly in the database to
  keep the setup dependency-free (no file storage / S3 needed for a coursework
  project). Keep images small (under ~1.5MB).
