-- ─────────────────────────────────────────────────────────────────────────────
-- 014_profiles_location.sql
-- Add district and taluk columns to the profiles table so that the full
-- 3-tier location collected during registration (State → District → Taluk)
-- is persisted in the database, not just in auth.users user_metadata.
-- ─────────────────────────────────────────────────────────────────────────────

alter table profiles
  add column if not exists district text,
  add column if not exists taluk    text;
