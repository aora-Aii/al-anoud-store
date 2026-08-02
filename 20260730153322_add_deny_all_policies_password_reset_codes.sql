/*
# Add deny-all RLS policies to password_reset_codes

## Why
The `password_reset_codes` table had RLS enabled but no policies. While the
service role key (used by the edge function) bypasses RLS entirely, a table
with RLS enabled and zero policies is flagged by security scanners. Adding
explicit deny-all policies for `anon` and `authenticated` documents the
intent — no frontend client may read, insert, update, or delete reset codes
directly. Only the edge function (service role, RLS-bypassing) can touch it.

## Changes
- 4 deny-all policies on `password_reset_codes` (SELECT, INSERT, UPDATE, DELETE)
  scoped to `anon, authenticated`, all with `USING (false)` / `WITH CHECK (false)`
- No change to edge function behavior (service role bypasses RLS)

## Security
- Frontend clients (anon key or authenticated session) cannot access
  password_reset_codes in any way.
- The edge function continues to manage codes using the service role key.
*/

DROP POLICY IF EXISTS "deny_select_reset_codes" ON password_reset_codes;
CREATE POLICY "deny_select_reset_codes" ON password_reset_codes FOR SELECT
  TO anon, authenticated USING (false);

DROP POLICY IF EXISTS "deny_insert_reset_codes" ON password_reset_codes;
CREATE POLICY "deny_insert_reset_codes" ON password_reset_codes FOR INSERT
  TO anon, authenticated WITH CHECK (false);

DROP POLICY IF EXISTS "deny_update_reset_codes" ON password_reset_codes;
CREATE POLICY "deny_update_reset_codes" ON password_reset_codes FOR UPDATE
  TO anon, authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "deny_delete_reset_codes" ON password_reset_codes;
CREATE POLICY "deny_delete_reset_codes" ON password_reset_codes FOR DELETE
  TO anon, authenticated USING (false);
