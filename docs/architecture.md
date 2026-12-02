# Architecture — Event Booking System

## Overview

This is a **monorepo** containing three top-level packages:

| Package | Technology | Purpose |
|---------|-----------|---------|
| `frontend/` | React 18 + TypeScript + Vite + Tailwind CSS | Browser UI |
| `backend/` | Node.js 20 + Express 4 + TypeScript | REST API server |
| Database | PostgreSQL 14+ (Neon cloud / local) | Persistent storage |

---

## High-Level Architecture

```
Browser
  │
  ▼
React SPA (Vite, port 5173)
  │  Axios requests → /api/*
  ▼
Express REST API (port 3001)
  │  SQL via node-postgres (pg)
  ▼
PostgreSQL database
```

In production, the SPA is deployed to **Vercel** and the API is deployed to **Render**, both pointing to a **Neon** serverless PostgreSQL instance.

---

## Backend Layers

```
HTTP Request
     │
     ▼
Route (routes/*.ts)
     │
     ▼
Middleware chain:
  auth.middleware.ts   — Verifies JWT, attaches req.user
  role.middleware.ts   — Checks user role (USER / ORGANIZER)
  validation.middleware.ts — Runs Zod schema
     │
     ▼
Controller (controllers/*.ts)
  — Reads req, calls service, sends res
     │
     ▼
Service (services/*.ts)
  — Business logic, orchestrates repositories
     │
     ▼
Repository (repositories/*.ts)
  — SQL queries; uses pg Pool or PoolClient for transactions
     │
     ▼
PostgreSQL
```

---

## G1 — No Overselling: How It Works

Every seat allocation goes through this sequence inside a **single database transaction**:

```
BEGIN;

-- 1. Lock the event row. All concurrent requests for this event
--    queue here and execute serially.
SELECT * FROM events WHERE id = $eventId FOR UPDATE;

-- 2. Expire overdue holds inside the same transaction.
UPDATE holds SET status = 'EXPIRED'
WHERE event_id = $eventId AND status = 'ACTIVE' AND expires_at < NOW();

-- 3. Count seats already allocated.
SELECT
  SUM(quantity) FILTER (WHERE status = 'ACTIVE')    AS held,
  SUM(quantity) FILTER (WHERE status = 'CONFIRMED') AS booked
FROM holds
WHERE event_id = $eventId;

-- 4. available = capacity - held - booked
-- 5. If available < requested → ROLLBACK, return 409
-- 6. Otherwise → INSERT new hold → COMMIT
```

The `SELECT FOR UPDATE` row lock is what prevents overselling. Any second request that tries to lock the same event row will wait until the first transaction finishes.

---

## G2 — Hold Expiration

Holds expire by **two mechanisms**:

1. **Lazy (transactional):** Inside every hold-creation and availability-check transaction, overdue ACTIVE holds are updated to EXPIRED before counting. This is the primary enforcement path.
2. **Background sweep:** `expireHolds.job.ts` runs every 30 seconds to clean up stale holds that were never touched by a lazy path. This keeps the database tidy and ensures old holds don't block availability reads.

---

## G3 — Idempotent Confirmation

The `confirmBooking` endpoint:

1. Accepts an `idempotency_key` from the client.
2. Hashes the full request body (hold ID + key).
3. Looks up `(user_id, idempotency_key)` in the `idempotency_keys` table.
   - **Found, same hash** → return the original booking (200).
   - **Found, different hash** → return 409 (payload mismatch).
   - **Not found** → proceed, insert booking and idempotency record atomically.

Additionally, the `bookings` table has a `UNIQUE (hold_id)` constraint so the database itself prevents double-confirmation even without the idempotency table.

---

## G4 — Server-Side Ownership

All private operations (cancel hold, confirm hold, cancel booking, view my holds/bookings) check ownership exclusively on the server:

```typescript
// Server reads user identity from the verified JWT.
const userId = req.user.userId;

// Repository scopes the query to that user.
WHERE user_id = $userId AND id = $resourceId
```

The frontend never passes the user's ID in the request body. Identity comes only from the signed JWT.

---

## G5 — Exact Inventory Reconciliation

There is no separate `available_seats` counter. Availability is always computed on-demand:

```sql
available = capacity
  - SUM(holds.quantity WHERE status = 'ACTIVE')
  - SUM(holds.quantity WHERE status = 'CONFIRMED')   -- confirmed holds
  - SUM(bookings.quantity WHERE status = 'CONFIRMED')
```

This means the number is always correct — no drift, no race conditions on a counter column.

---

## Background Jobs

| Job | Interval | Purpose |
|-----|----------|---------|
| `startExpireHoldsJob` | 30 s | Sets `status = 'EXPIRED'` on overdue active holds |

---

## Frontend Architecture

```
main.tsx
  └─ BrowserRouter
       └─ AuthProvider (context/AuthContext.tsx)
            └─ App.tsx
                 ├─ Navbar.tsx
                 ├─ Routes
                 │    ├─ / → Home.tsx
                 │    ├─ /events → Events.tsx
                 │    ├─ /events/:id → EventDetails.tsx
                 │    ├─ /login → Login.tsx
                 │    ├─ /register → Register.tsx
                 │    ├─ /dashboard (protected) → Dashboard.tsx
                 │    ├─ /my-holds (protected) → MyHolds.tsx
                 │    ├─ /my-bookings (protected) → MyBookings.tsx
                 │    ├─ /create-event (organizer) → CreateEvent.tsx
                 │    ├─ /organizer (organizer) → OrganizerDashboard.tsx
                 │    ├─ /profile (protected) → Profile.tsx
                 │    └─ * → NotFound.tsx
                 └─ Footer.tsx
```

Authentication state is stored in React context and persisted in `localStorage` (token only).
