# Event Booking System

A full-stack event seat reservation system built for the Snovasys Fresher Hiring Challenge 2026.

## Features

- JWT registration and login
- USER and ORGANIZER roles
- PostgreSQL event and booking storage
- Transactional seat holds with PostgreSQL row locks
- Two-minute hold expiration
- Idempotent booking confirmation
- Ownership authorization
- Responsive React dashboard
- Concurrent hold protection

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL, node-postgres
- Tests: Vitest, Supertest

## Setup

Requirements: Node.js 20+, npm, and PostgreSQL 14+.

```powershell
cd D:\Snowsays\event-booking-system
npm install
npm install --prefix backend
npm install --prefix frontend
Copy-Item backend\.env.example backend\.env
```

Set `DATABASE_URL`, `JWT_SECRET`, and `FRONTEND_URL` in `backend\.env`.

```sql
CREATE DATABASE event_booking;
```

```powershell
npm run migrate
npm run seed
npm run dev
```

Frontend: http://127.0.0.1:5173
Backend: http://127.0.0.1:3001
Health: http://127.0.0.1:3001/health

## Test Accounts

After seeding:

- Organizer: `organizer@example.com` / `Password123!`
- User: `alice@example.com` / `Password123!`

## Commands

```powershell
npm run build
npm test
npm run migrate
npm run seed
```

Set `DATABASE_URL` to a PostgreSQL test database before running integration tests.

## G1-G5

- **G1:** Hold creation and inventory-changing operations lock the event row inside a transaction.
- **G2:** Holds expire after the configured TTL; availability and the background job release expired seats.
- **G3:** Idempotency keys and a unique database constraint prevent duplicate confirmations.
- **G4:** JWT identity and ORGANIZER role middleware protect private and organizer operations.
- **G5:** Availability is calculated from active holds and confirmed bookings, never a separate unreliable counter.

## API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/events`
- `GET /api/events`
- `GET /api/events/:id`
- `GET /api/events/:id/availability`
- `POST /api/holds`
- `GET /api/holds/my`
- `POST /api/holds/:id/cancel`
- `POST /api/holds/:id/confirm`
- `GET /api/bookings/my`
- `POST /api/bookings/:id/cancel`

## Deployment

1. Create a Neon PostgreSQL database.
2. Deploy `backend` to Render using `npm install && npm run build && npm start`.
3. Set Render `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, and `NODE_ENV=production`.
4. Run `npm run migrate --prefix backend` with Render shell or migration configuration.
5. Deploy `frontend` to Vercel and set `VITE_API_BASE_URL` to the Render backend URL.
6. Set `FRONTEND_URL` to the Vercel origin and redeploy the backend.

Deployment is complete only after a live health check and browser/API verification.
