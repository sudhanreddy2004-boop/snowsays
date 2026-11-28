-- Migration 005: Create idempotency_keys table
-- Prevents duplicate bookings when a user retries a confirmation request.
-- The unique constraint on (user_id, idempotency_key) is the database-level guard.

CREATE TABLE IF NOT EXISTS idempotency_keys (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- The key the client generated for this specific confirmation attempt.
  idempotency_key VARCHAR(255) NOT NULL,
  -- A hash of the request body. If the same key is reused with a different
  -- body, we return 409 instead of silently creating a wrong booking.
  request_hash    VARCHAR(255) NOT NULL,
  -- The booking that was created for this idempotency key.
  -- NULL until the booking is committed.
  booking_id      UUID REFERENCES bookings(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- THE KEY CONSTRAINT: same user cannot reuse the same idempotency key.
  -- This is what prevents duplicate bookings at the database level.
  CONSTRAINT uq_idempotency_user_key UNIQUE (user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_idempotency_user ON idempotency_keys(user_id, idempotency_key);
