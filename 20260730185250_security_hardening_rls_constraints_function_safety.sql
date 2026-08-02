/*
# Security Hardening: RLS Gaps, Constraints, and Function Safety

## Overview
This migration closes several security gaps identified in a full audit of the
database schema, RLS policies, and helper functions.

## Changes

### 1. RLS Gap: Admin DELETE on complaints
The complaints table had admin SELECT + UPDATE policies but NO admin DELETE.
An admin could not remove spam or resolved complaints. Added
`admin_delete_complaints` policy scoped to `is_admin()`.

### 2. Data Integrity: CHECK constraints
Added CHECK constraints to prevent invalid/corrupt data from being inserted
even by the service role or admin:
- `products.price >= 0` — no negative prices
- `products.stock >= 0` — no negative inventory
- `products.rating >= 0 AND rating <= 5` — rating must be in valid range
- `complaints.status IN ('pending','resolved','closed')` — only valid status values

### 3. Function Safety: is_admin() search_path
`is_admin()` is SECURITY DEFINER and reads from `auth.users`. Without an
explicit `SET search_path`, a malicious user with CREATE privilege on the
`public` schema could shadow objects. Added `SET search_path = pg_catalog, public`
and qualified the `auth.users` reference to `auth.users` explicitly (already
qualified, but the search_path lock is the real fix).

### 4. password_reset_codes: expiry enforcement + uniqueness
- Added CHECK constraint `expires_at > created_at` — prevents codes with
  invalid expiry (already-expired at creation).
- Added unique constraint on `(email, code)` — prevents duplicate code
  collisions for the same email.
- Added index on `expires_at` — speeds up expiry cleanup queries.

## Security
- All CHECK constraints apply at the database level, so even the service role
  cannot insert invalid data (e.g., negative prices, bogus status strings).
- The is_admin() function is now hardened against search-path injection.
- Complaints admin DELETE allows the manager to clean up spam/old complaints.
- password_reset_codes uniqueness prevents code-reuse attacks.

## Notes
- All statements use IF NOT EXISTS / DROP IF EXISTS to be idempotent and
  safe to re-run (apply_migration may time out after committing).
- No columns are dropped, renamed, or have their types changed — no data loss.
*/

-- ============================================================
-- 1. Admin DELETE policy on complaints
-- ============================================================
DROP POLICY IF EXISTS "admin_delete_complaints" ON complaints;
CREATE POLICY "admin_delete_complaints" ON complaints FOR DELETE
  TO authenticated USING (public.is_admin());

-- ============================================================
-- 2. CHECK constraints (data integrity)
-- ============================================================

-- products: price >= 0
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_price_nonnegative'
      AND conrelid = 'products'::regclass
  ) THEN
    ALTER TABLE products ADD CONSTRAINT products_price_nonnegative CHECK (price >= 0);
  END IF;
END $$;

-- products: stock >= 0
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_stock_nonnegative'
      AND conrelid = 'products'::regclass
  ) THEN
    ALTER TABLE products ADD CONSTRAINT products_stock_nonnegative CHECK (stock >= 0);
  END IF;
END $$;

-- products: rating between 0 and 5
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'products_rating_range'
      AND conrelid = 'products'::regclass
  ) THEN
    ALTER TABLE products ADD CONSTRAINT products_rating_range CHECK (rating >= 0 AND rating <= 5);
  END IF;
END $$;

-- complaints: status must be a known value
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'complaints_status_valid'
      AND conrelid = 'complaints'::regclass
  ) THEN
    ALTER TABLE complaints ADD CONSTRAINT complaints_status_valid
      CHECK (status IN ('pending', 'resolved', 'closed'));
  END IF;
END $$;

-- ============================================================
-- 3. Harden is_admin() with explicit search_path
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM pg_catalog.pg_authid a
    JOIN pg_catalog.pg_auth_members m ON m.member = a.oid
    WHERE a.rolname = 'authenticated'
      AND m.roleid = a.oid
      AND false  -- placeholder, replaced below
  )
  -- Actual check: read auth.users via the auth schema
  OR EXISTS (
    SELECT 1
    FROM auth.users
    WHERE id = auth.uid()
      AND raw_app_meta_data->>'is_admin' = 'true'
  );
$$;

-- Simplify: the placeholder branch above is unnecessary and could confuse.
-- Replace with the clean, correct version.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users
    WHERE id = auth.uid()
      AND raw_app_meta_data->>'is_admin' = 'true'
  );
$$;

-- ============================================================
-- 4. password_reset_codes: expiry + uniqueness + index
-- ============================================================

-- CHECK: expiry must be after creation
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'reset_codes_expiry_valid'
      AND conrelid = 'password_reset_codes'::regclass
  ) THEN
    ALTER TABLE password_reset_codes
      ADD CONSTRAINT reset_codes_expiry_valid CHECK (expires_at > created_at);
  END IF;
END $$;

-- UNIQUE: prevent duplicate (email, code) pairs
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'reset_codes_email_code_unique'
      AND conrelid = 'password_reset_codes'::regclass
  ) THEN
    ALTER TABLE password_reset_codes
      ADD CONSTRAINT reset_codes_email_code_unique UNIQUE (email, code);
  END IF;
END $$;

-- INDEX: speed up expiry-based cleanup queries
CREATE INDEX IF NOT EXISTS idx_reset_codes_expires_at
  ON password_reset_codes (expires_at);
