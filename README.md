# Sweety — Blood Glucose Tracker

A full-stack web application for tracking daily blood glucose readings, viewing reports and interactive charts, switching between **Light / Dark / Teal** themes, emailing reports via Gmail SMTP, and sharing patient reports with assigned doctors.

## Features

### Core Features
- **Authentication & Roles**: Register with name, email, strong password (8+ chars, uppercase, lowercase, number, special char), and account type (**Patient** or **Doctor**). Passwords are hashed with **bcrypt** and sessions use **JWT**. Users only see their own readings.
- **Theme Changer (Light / Dark / Teal)**: Switch themes from the top-right toggle on Sign in, Sign up, and the Navbar. Saved in `localStorage` across sessions.
- **Home Page**: Overview of Sweety, blood glucose reference guide (`Low`, `Normal`, `Elevated`, `High`), explanation of the 4 daily slots, and quick links to **Readings**, **Dashboard**, and **Reports**.
- **Readings CRUD**: Add, view, edit, and delete readings across 4 slots (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`).
  - Empty value → `"Please enter a glucose value."`
  - Non-integer or outside `40–600` → `"Value must be between 40 and 600 mg/dl."`
  - Duplicate slot on same day → `"You already have an After lunch reading for this date."`
  - More than 4 readings on same day → `"You can add only 4 readings per day."`
  - Future date → `"Date cannot be in the future."`
- **Reports**:
  - **Daily** (selected date, lists each reading with its slot)
  - **Month-to-Date** (1st of month to selected date)
  - **Previous Month** (full previous month)
  - Shows highest, lowest, average (rounded to 1 decimal), reading count, and a friendly empty state when there are no readings.
- **Gmail SMTP Email Reports**: Click **Email my report** on Reports to send an HTML + plain-text report to the logged-in user's Gmail. Doctors also trigger an automatic email notification when assigning a new patient.

### Bonus Features
- **Pagination**: `GET /api/readings?page=1&limit=20` with Previous / Next controls in the Readings page.
- **Interactive Charts (Recharts)**:
  - Line chart (`Daily`, `Month-to-Date`, `Previous Month`) with shaded `70–140 mg/dl` normal band and dashed average line.
  - Bar chart of average glucose by time slot.
  - Donut chart of glucose range distribution & Time in Range percentage.
- **Docker**: `docker-compose.yml` starts PostgreSQL, Redis, backend, and frontend.
- **Frontend Tests**: React Testing Library tests for `ReadingForm` (6/6 passing).
- **Redis Report Caching**: Optional (enabled when `REDIS_URL` is set); clears user report cache on create/update/delete.
- **BullMQ Daily Reminder Job**: Optional scheduled `20:00` daily check logging patients with fewer than 4 readings when `REDIS_URL` is set (also runnable directly without Redis).
- **Doctor Role**: Doctors can send access requests to patients by email and view their reports and charts at `/doctor` **only after the patient approves** the request on their Home page. Patients can revoke access anytime.

---

## Screenshots

### Sign In & Create Account (with Light / Dark / Teal Theme Changer)
![Sign In Page](screenshots/01-login.jpg)
![Create Account Page](screenshots/02-register.jpg)

### Home, Dashboard & Readings
![Home Page](screenshots/03-home.png)
![Dashboard Page](screenshots/05-dashboard.png)
![Readings Page](screenshots/04-readings.png)

### Reports & Interactive Charts (Line, Bar & Donut)
![Reports and Charts](screenshots/06-reports-and-charts.png)

---

## Tech Stack
- **Frontend**: React 19, React Router, Axios, Recharts, React Testing Library
- **Backend**: Node.js, Express 5, PostgreSQL (`pg`), bcrypt, JWT, Nodemailer (Gmail SMTP)
- **Optional Infrastructure**: Redis (caching), BullMQ (scheduled daily reminders), Docker Compose

---

## Prerequisites
- **Node.js** v18+ (tested on v22)
- **PostgreSQL** v12+ (tested on v17)
- *(Optional)* **Docker & Docker Compose**
- *(Optional)* **Redis** (only needed for report caching and BullMQ scheduling)
- *(Optional)* **Gmail App Password** (for sending emails via SMTP)

---

## Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd "SWEETY BLOOD GLUCOSE TRACKER"
```

### 2. Install backend dependencies & configure `.env`
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` with your PostgreSQL credentials, JWT secret, and (optional) Gmail SMTP / Redis settings. Never commit `.env` files.

### 3. Install frontend dependencies & configure `.env`
```bash
cd ../frontend
npm install --legacy-peer-deps
cp .env.example .env
```

See [backend/.env.example](backend/.env.example) and [frontend/.env.example](frontend/.env.example) for every variable used (no real secrets included).

---

## Database Setup

### Create the database
```sql
CREATE DATABASE sweety_db;
```

### Option A: Empty tables only
```bash
cd backend
npm run setup-db
```

### Option B: Seed demo user with 60 days of sample readings
```bash
cd backend
npm run seed
```
Demo user created by `seed.js`:
- **Email**: `demo@sweety.com`
- **Password**: `demo123`

---

## Running the App

### Start backend server (Terminal 1)
```bash
cd backend
npm run dev
```
Runs at `http://localhost:5000` (health check: `GET /api/health`).

### Start frontend client (Terminal 2)
```bash
cd frontend
npm start
```
Runs at `http://localhost:3000`.

### Or run everything with Docker Compose
```bash
docker compose up --build
```
Starts PostgreSQL, Redis, backend (`:5000`), and frontend (`:3000`).

---

## Running Tests & Background Jobs

### Backend API tests (Node built-in test runner)
```bash
cd backend
npm test
```

### Frontend tests (React Testing Library)
```bash
cd frontend
CI=true npm test -- --watchAll=false
```
On Windows PowerShell:
```powershell
$env:CI='true'; npm --prefix frontend test -- --watchAll=false
```

### Production build check
```bash
npm --prefix frontend run build
```

### Run BullMQ reminder check manually (no Redis required)
```bash
node backend/utils/reminderJob.js
```

---

## API Overview

### Auth
- `POST /api/auth/register` — Register (`name`, `email`, `password`, optional `role`)
- `POST /api/auth/login` — Login (`email`, `password`)
- `GET /api/auth/me` — Get current user (JWT required)

### Readings (JWT required)
- `GET /api/readings?page=1&limit=20` — Paginated readings for logged-in user
- `GET /api/readings/:id` — Single reading
- `POST /api/readings` — Create reading (validates range, date, slot, duplicates, max 4/day)
- `PUT /api/readings/:id` — Update reading
- `DELETE /api/readings/:id` — Delete reading

### Reports (JWT required)
- `GET /api/reports/daily?date=YYYY-MM-DD` — Daily report
- `GET /api/reports/month-to-date?date=YYYY-MM-DD` — Month-to-date report
- `GET /api/reports/monthly?date=YYYY-MM-DD` — Previous month report
- `POST /api/reports/email` — Send report summary email via Gmail SMTP

### Doctor & Patient Consent (JWT required)
- `GET /api/doctor/requests` — Patient lists pending/approved doctor access requests
- `PATCH /api/doctor/requests/:id/approve` — Patient approves a doctor's access request
- `DELETE /api/doctor/requests/:id` — Patient declines or revokes a doctor's access
- `GET /api/doctor/patients` — Doctor lists assigned patients and approval status
- `POST /api/doctor/patients` — Doctor sends a pending access request by patient email (emails patient notice)
- `DELETE /api/doctor/patients/:patientId` — Doctor removes a patient assignment
- `GET /api/doctor/patients/:patientId/reports?date=YYYY-MM-DD` — Doctor views reports for an **approved** patient only (`403` if pending)

---

## Notes

### Assumptions
1. **Units**: Readings are stored and displayed in `mg/dl` only.
2. **Time slots**: Fixed to the 4 daily slots (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`).
3. **Dates**: Handled as `YYYY-MM-DD` strings end-to-end so date ranges never shift across timezones (e.g. IST `UTC+5:30`).
4. **Optional services**: Redis caching (`SCAN`-based invalidation) and BullMQ scheduling automatically activate only when `REDIS_URL` is configured, so local development works cleanly without Redis.
5. **Doctor access & consent**: Doctors only gain access to a patient's readings and reports after the patient explicitly approves the request on their Home page. Assignment emails are sent only on new requests (`ON CONFLICT DO NOTHING RETURNING id`).
6. **Strong password policy**: Enforced on new registrations while keeping existing demo login working.

### What I'd Improve with More Time
- Support exporting reports directly to PDF/CSV from the Reports page.
- Add doctor identity verification / admin approval before allowing new doctor accounts.
- Add refresh tokens, rate limiting, and structured request logging (e.g. Pino/Winston).
- Support `mmol/L` unit toggle alongside `mg/dl`.
- Add CI workflow (GitHub Actions) to run backend and frontend tests plus production builds on every push.
