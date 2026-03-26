-- ─────────────────────────────────────────────────────────────────────────────
-- 002_certificates.sql
-- Certificates issued to users upon course completion.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists certificates (
  id             uuid        primary key default gen_random_uuid(),
  certificate_no text        not null unique,
  user_id        uuid        not null references auth.users(id) on delete restrict,
  app_id         text        not null,           -- e.g. 'learn-ai'
  course_name    text        not null,
  user_name      text        not null,           -- snapshot of name at issuance
  score          int,                            -- optional percentage (0-100)
  issued_at      timestamptz not null default now(),
  metadata       jsonb       not null default '{}'::jsonb
);

-- Fast lookups by certificate_no (public verification)
create index if not exists certificates_no_idx on certificates(certificate_no);

-- Fast lookups by user_id (dashboard)
create index if not exists certificates_user_idx on certificates(user_id);

-- ── RLS ──────────────────────────────────────────────────────────────────────

alter table certificates enable row level security;

-- Authenticated users can read their own certificates
create policy if not exists "certificates_select_own"
  on certificates for select
  using (auth.uid() = user_id);

-- Public read of limited columns via server-side verify endpoint uses service role —
-- no anon select policy needed here; the verify API uses SUPABASE_SERVICE_ROLE_KEY.
