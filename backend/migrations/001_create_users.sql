-- Migration 001: Create users table
-- Users can have role USER (default) or ORGANIZER.
-- Passwords are stored as bcrypt hashes - never plain text.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         VARCHAR(255) NOT NULL,
  email        VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  -- Role controls what actions a user can take.
  -- Public registration only creates 'USER' role.
  -- 'ORGANIZER' is assigned manually or via seed script.
  role         VARCHAR(20) NOT NULL DEFAULT 'USER'
                 CHECK (role IN ('USER', 'ORGANIZER')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast lookups during login (email is used as username).
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Automatically update updated_at whenever the row changes.
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'users_updated_at'
  ) THEN
    CREATE TRIGGER users_updated_at
      BEFORE UPDATE ON users
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
