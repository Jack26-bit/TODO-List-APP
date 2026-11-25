# Cadence Task Studio — Full-Stack Todo Application

A full-stack productivity and task management dashboard built with **React + TypeScript + Tailwind CSS**, an **Express.js MVC REST API**, and direct **Supabase PostgreSQL** persistence using the official Node.js `pg` driver.

> **Architectural Guarantee**: Supabase is used **strictly** as a PostgreSQL database via `DATABASE_URL` and `pg.Pool`. No Supabase JavaScript SDK, Auth, Edge Functions, or REST APIs are used.

---

## 1. Architecture Overview

- **Frontend (`src/`)**: React 19, TypeScript, Tailwind CSS v4 (system-synced Light & Dark mode), Lucide React, and Axios (`src/services/taskService.ts`). Communicates exclusively with the Express REST API (`/api/tasks`).
- **Backend (`backend/`)**: Strict Express.js MVC layout:
  - `backend/config/database.js` — `pg.Pool` configuration using `DATABASE_URL` with TLS/SSL support and lazy initialization.
  - `backend/models/taskModel.js` — Parameterized SQL queries (`$1, $2, ...`) with allowlisted sort columns.
  - `backend/services/taskService.js` — Business logic and schema initialization check.
  - `backend/controllers/taskController.js` — HTTP status codes (`200`, `201`, `400`, `404`, `503`, `500`) and JSON responses.
  - `backend/routes/taskRoutes.js` — REST endpoints under `/api/tasks`.
  - `backend/middleware/validationMiddleware.js` — UUID validation, input sanitization, length/enum constraints.
  - `backend/middleware/errorMiddleware.js` — Centralized error translation without leaking database credentials.
  - `backend/server.js` — Express app factory and standalone server entry point.
- **Unified Runtime (`server.ts`)**: Serves the Express `/api` backend and the Vite React frontend on port `3000`.

---

## 2. Database Schema & Migration

The SQL migration script is located at:

```
backend/migrations/001_create_tasks_table.sql
```

It creates:
- `tasks` table with `UUID` primary key (`gen_random_uuid()`), `title`, `description`, `category`, `priority` (`Low` | `Medium` | `High`), `status` (`Pending` | `In Progress` | `Completed`), `due_date`, `created_at`, and `updated_at`.
- `CHECK` constraints for `priority` and `status`.
- Indexes on `status`, `priority`, `category`, `due_date`, and `created_at DESC`.
- `trg_tasks_updated_at` PostgreSQL trigger that automatically updates `updated_at` whenever a row is modified.

---

## 3. Supabase PostgreSQL Connection Instructions

1. Open your **Supabase Dashboard** → select your project → click **Connect** (or **Project Settings → Database**).
2. Copy the **Connection String (URI)** (recommended: **Session pooler** or **Transaction pooler** URI for IPv4/cloud deployments, e.g. `postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres`).
3. Replace `[YOUR-PASSWORD]` with your database password.
4. Set `DATABASE_URL` in **AI Studio → Settings → Secrets** (or in a local `.env` file, never committed to git).
5. Run the SQL migration `backend/migrations/001_create_tasks_table.sql` in the **Supabase SQL Editor** (the backend also verifies and creates the table automatically on first request if the role has DDL permissions).

---

## 4. Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env and set DATABASE_URL

# 3. Start full-stack dev server (port 3000)
npm run dev

# 4. Build and run production bundle
npm run build
npm start
```

---

## 5. REST API Documentation

Base URL: `/api/tasks`

| Method | Endpoint | Description | Success Status |
|---|---|---|---|
| `POST` | `/api/tasks` | Create a new task | `201 Created` |
| `GET` | `/api/tasks` | Retrieve all tasks (supports `search`, `category`, `priority`, `status`, `sortBy`, `sortOrder`) | `200 OK` |
| `GET` | `/api/tasks/:id` | Retrieve a single task by UUID | `200 OK` |
| `PUT` | `/api/tasks/:id` | Update full task details | `200 OK` |
| `PATCH` | `/api/tasks/:id/status` | Update task status (`Pending`, `In Progress`, `Completed`) | `200 OK` |
| `DELETE` | `/api/tasks/:id` | Permanently delete a task | `200 OK` |
| `GET` | `/api/health` | Check Express API & PostgreSQL pool health | `200 OK` / `503` |

### Error Status Codes
- `400 Bad Request` — Invalid UUID, missing required `title`, invalid `priority`/`status` enum, invalid `due_date`, or malformed JSON.
- `404 Not Found` — Task UUID does not exist or unknown API route.
- `413 Payload Too Large` — Request body exceeds `100kb`.
- `503 Service Unavailable` — `DATABASE_URL` not configured or PostgreSQL unreachable.
- `500 Internal Server Error` — Unexpected server error.

---

## 6. Verification & Testing

Run the integration test suite:

```bash
node backend/tests/crud.test.js
```

This tests UUID validation, input sanitization, invalid payload rejection, missing `DATABASE_URL` fallback, and full PostgreSQL `POST → GET → PUT → PATCH → DELETE` lifecycle when `DATABASE_URL` is configured.
