-- ─────────────────────────────────────────────────────────────────────────────
-- 007_tickets.sql
-- Support ticket system with categories, statuses, replies, and proofs.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Tables ───────────────────────────────────────────────────────────────────

create table if not exists tickets (
  id                 uuid        primary key default gen_random_uuid(),
  user_id            uuid        not null references auth.users(id) on delete cascade,
  course_app_id      text,                    -- optional: which course the ticket relates to
  category           text        not null
                       check (category in (
                         'Payment Made Authorization Not Made',
                         'Payment Wrongly Made, Refund',
                         'Paid Course Not Satisfactory',
                         'Other'
                       )),
  other_text         text,                    -- required when category = 'Other', max 100 chars
  status             text        not null default 'NOT_SEEN_YET'
                       check (status in ('NOT_SEEN_YET', 'UNDER_REVIEW', 'RESOLVED')),
  proof_object_path  text,                    -- Supabase Storage: ticket_proofs/<user_id>/<ticket_id>/<filename>
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists tickets_user_idx   on tickets(user_id);
create index if not exists tickets_status_idx on tickets(status);

-- Auto-update updated_at on row change
create or replace function tickets_set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tickets_updated_at on tickets;
create trigger tickets_updated_at
  before update on tickets
  for each row execute procedure tickets_set_updated_at();

create table if not exists ticket_replies (
  id              uuid        primary key default gen_random_uuid(),
  ticket_id       uuid        not null references tickets(id) on delete cascade,
  sender_user_id  uuid        not null references auth.users(id) on delete cascade,
  sender_role     text        not null check (sender_role in ('user', 'admin')),
  body            text        not null,
  created_at      timestamptz not null default now()
);

create index if not exists tr_ticket_idx on ticket_replies(ticket_id);
create index if not exists tr_sender_idx on ticket_replies(sender_user_id);

-- ── Storage bucket (must also be created in Supabase UI or via storage API) ──
-- Bucket name : ticket_proofs
-- Public      : false
-- Object path : <user_id>/<ticket_id>/<filename>
--
-- Create the bucket via the Supabase SQL editor if not yet done:
--   select storage.create_bucket('ticket_proofs', '{"public": false}');
--
-- The RLS policies below assume the bucket already exists.

-- Users can upload their own proofs
create policy if not exists "ticket_proofs_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'ticket_proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Unified SELECT policy:
--   authenticated users see their own uploads;
--   admins (profiles.is_admin = true) see all uploads.
-- This is the canonical policy — drop legacy split policies if they exist.
drop policy if exists "ticket_proofs_select_own"   on storage.objects;
drop policy if exists "ticket_proofs_select_admin"  on storage.objects;

create policy if not exists "ticket_proofs_select"
  on storage.objects for select
  using (
    bucket_id = 'ticket_proofs'
    and auth.role() = 'authenticated'
    and (
      (select is_admin from profiles where id = auth.uid())
      or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

-- ── RLS ──────────────────────────────────────────────────────────────────────

alter table tickets        enable row level security;
alter table ticket_replies enable row level security;

-- Users can read their own tickets
create policy if not exists "tickets_select_own"
  on tickets for select
  using (auth.uid() = user_id);

-- Admins can read all tickets
create policy if not exists "tickets_select_admin"
  on tickets for select
  using (exists (
    select 1 from profiles where id = auth.uid() and role = 'ADMIN'
  ));

-- Users can create tickets if not banned
create policy if not exists "tickets_insert_own"
  on tickets for insert
  with check (
    auth.uid() = user_id
    and not exists (
      select 1 from profiles where id = auth.uid() and is_banned = true
    )
  );

-- Only admins can update ticket status
create policy if not exists "tickets_update_admin"
  on tickets for update
  using (exists (
    select 1 from profiles where id = auth.uid() and role = 'ADMIN'
  ));

-- Users can read replies on their own tickets
create policy if not exists "tr_select_own_ticket"
  on ticket_replies for select
  using (exists (
    select 1 from tickets t where t.id = ticket_id and t.user_id = auth.uid()
  ));

-- Admins can read all replies
create policy if not exists "tr_select_admin"
  on ticket_replies for select
  using (exists (
    select 1 from profiles where id = auth.uid() and role = 'ADMIN'
  ));

-- Users can add replies to their own tickets (if not banned)
create policy if not exists "tr_insert_own"
  on ticket_replies for insert
  with check (
    sender_user_id = auth.uid()
    and sender_role = 'user'
    and not exists (
      select 1 from profiles where id = auth.uid() and is_banned = true
    )
    and exists (
      select 1 from tickets t where t.id = ticket_id and t.user_id = auth.uid()
    )
  );

-- Admins can add replies to any ticket
create policy if not exists "tr_insert_admin"
  on ticket_replies for insert
  with check (
    sender_user_id = auth.uid()
    and sender_role = 'admin'
    and exists (
      select 1 from profiles where id = auth.uid() and role = 'ADMIN'
    )
  );
