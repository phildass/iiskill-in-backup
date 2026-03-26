-- ─────────────────────────────────────────────────────────────────────────────
-- 003_payments.sql
-- Immutable payment event log + normalised payment records.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Raw webhook event log ────────────────────────────────────────────────────

create table if not exists payment_events (
  id          uuid        primary key default gen_random_uuid(),
  provider    text        not null default 'razorpay',
  event_id    text        not null,               -- Razorpay event id (unique)
  payload     jsonb       not null,
  received_at timestamptz not null default now(),
  constraint payment_events_provider_event_uq unique (provider, event_id)
);

create index if not exists payment_events_event_idx on payment_events(event_id);

-- ── Normalised payment record ────────────────────────────────────────────────

create table if not exists payments (
  id                  uuid        primary key default gen_random_uuid(),
  provider            text        not null default 'razorpay',
  provider_payment_id text        not null unique,  -- Razorpay payment_id
  provider_order_id   text,                         -- Razorpay order_id
  user_id             uuid        references auth.users(id) on delete set null,
  email               text,
  amount              int         not null,         -- in paise (INR × 100)
  currency            text        not null default 'INR',
  status              text        not null,         -- created/captured/failed/refunded
  app_id              text        not null,
  course_id           text,
  created_at          timestamptz not null default now(),
  captured_at         timestamptz
);

create index if not exists payments_user_idx  on payments(user_id);
create index if not exists payments_order_idx on payments(provider_order_id);

-- ── RLS ──────────────────────────────────────────────────────────────────────

alter table payment_events enable row level security;
-- No policies — only service role may read/write

alter table payments enable row level security;

-- Authenticated users can read their own payments
create policy if not exists "payments_select_own"
  on payments for select
  using (auth.uid() = user_id);
