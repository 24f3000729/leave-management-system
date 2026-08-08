# LeaveEase – Leave Management System (MERN)

Production-ready HR leave management for **Managers** and **Employees**, with JWT auth, email notifications, dashboards, and analytics.

## Stack

- **Frontend:** React (Vite), Tailwind CSS, Redux Toolkit, React Router, Recharts, Framer Motion
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Nodemailer

## Prerequisites

- Node.js 18+
- MongoDB running locally (or update `MONGODB_URI`)

## Setup

### 1. Backend

```bash
cd backend
cp .env.template .env
npm install
npm run dev
```

API runs at `http://localhost:5000`.

Default manager (auto-seeded if none exists):

- Email: `manager@company.com`
- Password: `admin`

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`.

### Email (optional)

If `EMAIL_USER` / `EMAIL_PASS` are empty in `backend/.env`, emails are logged to the backend console (simulation mode). Configure SMTP (e.g. Mailtrap) for real delivery.

## Roles

| Role     | Capabilities |
|----------|----------------|
| Manager  | Dashboard, employees CRUD, leave approve/reject/hold, employee history, notifications |
| Employee | Dashboard, apply leave, my leaves, analytics, profile |

New employees get default password `1234` and a welcome email with login credentials.

## API Overview

- `POST /api/login` · `POST /api/logout` · `GET /api/me` · `PUT /api/change-password`
- `POST /api/employee` · `GET /api/employees` · `GET|PUT|DELETE /api/employee/:id`
- `POST /api/leave` · `GET /api/leave` · `GET /api/leave/:id` · `PUT /api/leave/:id/status` · `GET /api/leave/history/:employeeId`
- `GET /api/dashboard/manager` · `GET /api/dashboard/employee`
