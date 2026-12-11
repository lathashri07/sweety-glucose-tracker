# Sweety — Blood Glucose Tracker

**Sweety** is a full-stack blood glucose tracking web application built with **React, Express, Node.js, and PostgreSQL**. Patients can register and log in securely, record up to **4 daily blood glucose readings** across meal slots, explore **Daily**, **Month-to-Date**, and **Monthly** reports with interactive trend charts, and receive **in-app chat-style reminders** powered by BullMQ and Redis.

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Recharts, Axios, Lucide React
- **Backend:** Node.js, Express 5, PostgreSQL (`pg` with raw SQL migrations), `bcryptjs`, `jsonwebtoken`, `helmet`
- **Caching & Background Jobs:** Redis (`ioredis`), BullMQ
- **Testing:** Jest + Supertest (backend), Vitest + React Testing Library (frontend)

---

## Features Implemented

### Core Features
1. **Authentication & User Isolation**
   - Register with name, email, and password; log in with JWT bearer authentication (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`).
   - Passwords hashed using `bcryptjs` (never stored or returned in plain text).
   - Every reading, report, and notification query is strictly scoped to the authenticated user.
2. **Readings Management (CRUD + Validation)**
   - Daily 4-Slot Tracker (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`) and Reading History table with slot filtering.
   - Enforces all validation rules in both the UI and API:
     - Required value (`"Please enter a glucose value."`)
     - Whole number between `40` and `600` mg/dl (`"Value must be between 40 and 600 mg/dl."`)
     - One reading per slot per day (`"You already have an <Slot> reading for this date."`)
     - Maximum 4 readings per day (`"You can add only 4 readings per day."`)
     - No future dates (`"Date cannot be in the future."`)
3. **Reports (Daily, Month-to-Date, Monthly)**
   - Displays **Highest**, **Lowest**, **Average** (rounded to 1 decimal place), and **Total Readings** for any selected date:
     - **Daily:** Selected date, plus a slot-ordered breakdown of each reading.
     - **Month-to-Date:** 1st of the selected month through the selected date.
     - **Monthly:** Full previous calendar month (handling year rollovers and leap years).
   - Friendly empty states when no readings exist for a period.

### Bonus Features Implemented
- **Pagination:** `GET /api/readings?page=1&limit=20` with page metadata and table navigation controls.
- **Interactive Charts:** Recharts line chart of readings across the Month-to-Date or Previous Month with `70` / `140 mg/dl` reference lines.
- **Frontend Component Tests:** React Testing Library + Vitest suite for `ReadingForm` validation, submission, and edit/error flows.
- **Redis Report Caching:** Caches `GET /api/reports?date=...` per user (`X-Cache: HIT | MISS | BYPASS`) and invalidates user cache automatically whenever a reading is created, updated, or deleted. Falls back gracefully to PostgreSQL if Redis is offline.
- **BullMQ Daily Reminder Job + In-App Notifications:** Scheduled cron job (`0 20 * * *`) and manual trigger (`POST /api/jobs/daily-reminder`) find users with `< 4` readings on the target day, log reminders, and persist per-user messages surfaced in a chat-style **Sweety Assistant** notification drawer in the navbar.

---

## Project Structure

```text
sweety/
├── .env.example
├── README.md
├── backend/
│   ├── src/
│   │   ├── config/          # Env, PostgreSQL pool, Redis/BullMQ connections
│   │   ├── constants/       # Canonical 4 meal slot definitions
│   │   ├── controllers/     # Auth, Readings, Reports, Notifications, Jobs
│   │   ├── db/
│   │   │   ├── migrations/  # 001_create_users, 002_create_readings, 003_create_notifications
│   │   │   ├── migrate.js   # Transaction-safe migration runner
│   │   │   └── seed.js      # Idempotent demo user + sample readings generator
│   │   ├── jobs/            # BullMQ reminder queue, service, and worker
│   │   ├── middleware/      # JWT auth guard & global error handler
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic, SQL queries, Redis cache
│   │   ├── utils/           # AppError and calendar-safe date helpers
│   │   └── validators/      # Strict input validation rules & exact messages
│   └── tests/               # Jest + Supertest unit & integration tests
└── frontend/
    └── src/
        ├── api/             # Axios client & API modules
        ├── components/      # DailySlotTracker, ReadingForm, ReadingsTable, GlucoseChart, NotificationBell, etc.
        ├── context/         # AuthContext
        ├── pages/           # LoginPage, RegisterPage, DashboardPage, ReportsPage
        ├── utils/           # Date formatting & clinical glucose status badges
        └── __tests__/       # Vitest + React Testing Library tests
```

---

## Prerequisites

- **Node.js** v18+ (tested with v20+) and **npm**
- **PostgreSQL** (local instance running on port `5432`)
- **Redis** *(optional for core features; required for report caching and the BullMQ reminder worker)*

---

## Installation & Environment Setup

1. **Clone the repository and install dependencies:**
   ```bash
   git clone <your-repo-url>
   cd sweety

   cd backend
   npm install

   cd ../frontend
   npm install
   ```

2. **Configure environment variables:**
   Copy the root `.env.example` to `backend/.env` and update your local PostgreSQL password and `JWT_SECRET` (see `.env.example` for all supported variables):
   ```bash
   # From the project root:
   cp .env.example backend/.env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example backend\.env`)*

---

## Database Setup (PostgreSQL)

1. **Create the development and test databases:**
   ```bash
   psql -U postgres -c "CREATE DATABASE sweety_db;"
   psql -U postgres -c "CREATE DATABASE sweety_test_db;"
   ```

2. **Run SQL migrations:**
   ```bash
   cd backend
   npm run migrate
   ```

3. **Seed demo data:**
   ```bash
   npm run seed
   ```
   This creates a demo account with realistic readings spanning the entire previous month through today:
   - **Email:** `demo@sweety.app`
   - **Password:** `Demo@1234`

   *(You can also click **"Fill Demo Credentials"** on the Login page.)*

---

## Running the Application

Open terminals from the `sweety/` root:

1. **Start the Backend API (`http://localhost:5000`):**
   ```bash
   cd backend
   npm run dev
   ```
   Verify health check: `http://localhost:5000/health`

2. **Start the Frontend Client (`http://localhost:5173`):**
   ```bash
   cd frontend
   npm run dev
   ```
   *(Vite proxies `/api` and `/health` requests to `http://localhost:5000` automatically.)*

3. **Start Redis & the BullMQ Reminder Worker *(optional, for caching & reminders)*:**
   Ensure Redis is running on `localhost:6379` (for example, via Docker: `docker run -d --name sweety-redis -p 6379:6379 redis:7-alpine`), then run:
   ```bash
   cd backend
   npm run worker
   ```

---

## Running Tests

### Backend Tests (Jest + Supertest)
Uses `sweety_test_db` (never touches `sweety_db`):
```bash
cd backend
npm test
```
Covers date/calendar edge cases, auth & bcrypt hashing, user isolation, all 5 reading validation rules, pagination, report aggregations, and reminder/cache services (5 suites, 17 tests).

### Frontend Tests (Vitest + React Testing Library)
```bash
cd frontend
npm test
```
Covers `ReadingForm` slot rendering, all client-side validation rules, edit pre-filling, server error display, and submission payload formatting (6 tests).

---

## API Overview

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/health` | No | Server & PostgreSQL health status |
| `POST` | `/api/auth/register` | No | Register user & return JWT |
| `POST` | `/api/auth/login` | No | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Yes | Get authenticated user profile |
| `GET` | `/api/readings` | Yes | List user readings (`?page=1&limit=20&date=&startDate=&endDate=&slot=`) |
| `POST` | `/api/readings` | Yes | Add reading (invalidates report cache) |
| `PUT` | `/api/readings/:id` | Yes | Update reading (invalidates report cache) |
| `DELETE` | `/api/readings/:id` | Yes | Delete reading (invalidates report cache) |
| `GET` | `/api/reports` | Yes | Daily, Month-to-Date, and Monthly reports (`?date=YYYY-MM-DD`) |
| `POST` | `/api/jobs/daily-reminder` | Yes | Queue BullMQ daily reminder job |
| `GET` | `/api/notifications` | Yes | List user's reminder notifications & unread count |
| `PATCH` | `/api/notifications/:id/read` | Yes | Mark a notification as read |
| `PATCH` | `/api/notifications/read-all` | Yes | Mark all notifications as read |

---

## Notes

### Assumptions
- **Calendar Dates Without Timezone Drift:** `reading_date` and `reminder_date` are stored as PostgreSQL `DATE` columns and formatted with `TO_CHAR(..., 'YYYY-MM-DD')` so readings never shift by a day across UTC and local timezones (e.g., IST `+05:30`). `"Date cannot be in the future"` compares against the server's local calendar date.
- **Validation Order (Max 4 vs. Duplicate Slot):** Because there are 4 fixed slots (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`), `readings.service.js` checks `count >= 4` before checking for duplicate slots on that date. That ensures both `"You can add only 4 readings per day."` (when all 4 slots are filled) and `"You already have an <Slot> reading for this date."` (when 1–3 slots are filled) are reachable and enforced alongside PostgreSQL `UNIQUE`/`CHECK` constraints.
- **Graceful Redis Degradation:** If Redis is offline or unconfigured during local development or tests, report endpoints fall back to PostgreSQL (`X-Cache: BYPASS`) rather than failing or hanging.
- **Scope:** Implemented all core features and bonus tasks except the Doctor role, as planned. (Note: the app is titled **Sweety** consistently across the UI, API, and docs.)

### What I Would Improve With More Time
- **Docker Compose Setup:** Add a `docker-compose.yml` for one-command startup of PostgreSQL, Redis, API, worker, and frontend.
- **Real Notification Delivery:** Extend the BullMQ reminder worker to send email/push notifications alongside the in-app chat assistant feed, respecting each user's local timezone and preferred reminder hour.
- **Personalized Clinical Targets & Exports:** Allow patients to configure custom fasting/post-meal target ranges and export Monthly/MTD summaries as PDF or CSV reports for doctor appointments.
- **Account Security & E2E Tests:** Add refresh token rotation, password reset via email, and end-to-end Playwright browser tests covering full user flows.