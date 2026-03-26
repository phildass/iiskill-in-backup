-- ─────────────────────────────────────────────────────────────────────────────
-- 005_profiles_moderation.sql
-- Add moderation, paid-user tracking, and is_admin columns to profiles.
-- ─────────────────────────────────────────────────────────────────────────────

alter table profiles
  add column if not exists strikes_count  int     not null default 0,
  add column if not exists is_banned      boolean not null default false,
  add column if not exists is_paid_user   boolean not null default false;

-- is_admin: generated boolean derived from the existing role column.
-- Allows RLS policies and client code to reference a clean boolean rather than
-- doing string comparisons against 'ADMIN' everywhere.
alter table profiles
  add column if not exists is_admin boolean
    generated always as (role = 'ADMIN') stored;

-- Fast lookup for ban checks used by API route guards
create index if not exists profiles_is_banned_idx on profiles(is_banned) where is_banned = true;
-- Fast lookup for admin checks used in storage RLS and join queries
create index if not exists profiles_is_admin_idx  on profiles(is_admin)  where is_admin  = true;
