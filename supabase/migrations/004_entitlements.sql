-- ─────────────────────────────────────────────────────────────────────────────
-- 004_entitlements.sql
-- Access grants for paid courses — single source of truth.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists entitlements (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references auth.users(id) on delete cascade,
  app_id     text        not null,           -- e.g. 'learn-ai'
  course_id  text,                           -- optional sub-course within the app
  source     text        not null            -- 'payment' | 'admin_grant'
               check (source in ('payment', 'admin_grant')),
  payment_id uuid        references payments(id) on delete set null,
  starts_at  timestamptz not null default now(),
  ends_at    timestamptz,                    -- null = lifetime access
  created_at timestamptz not null default now()
);

-- Prevent duplicate grants for the same user+app
create unique index if not exists entitlements_user_app_uq
  on entitlements(user_id, app_id)
  where ends_at is null;

create index if not exists entitlements_user_idx on entitlements(user_id);

-- ── RLS ──────────────────────────────────────────────────────────────────────

alter table entitlements enable row level security;

-- Authenticated users can read their own active entitlements
create policy if not exists "entitlements_select_own"
  on entitlements for select
  using (
    auth.uid() = user_id
    and (ends_at is null or ends_at > now())
  );

-- Only service role may insert/update/delete entitlements
