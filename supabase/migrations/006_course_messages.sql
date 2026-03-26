-- ─────────────────────────────────────────────────────────────────────────────
-- 006_course_messages.sql
-- Threaded coordinator messaging: one thread per user × course, N messages.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Tables ───────────────────────────────────────────────────────────────────

create table if not exists course_message_threads (
  id             uuid        primary key default gen_random_uuid(),
  user_id        uuid        not null references auth.users(id) on delete cascade,
  course_app_id  text        not null,    -- e.g. 'learn-ai'
  created_at     timestamptz not null default now(),
  -- One thread per user × course
  constraint course_message_threads_user_course_uq unique (user_id, course_app_id)
);

create index if not exists cmt_user_idx   on course_message_threads(user_id);
create index if not exists cmt_course_idx on course_message_threads(course_app_id);

create table if not exists course_messages (
  id              uuid        primary key default gen_random_uuid(),
  thread_id       uuid        not null references course_message_threads(id) on delete cascade,
  sender_user_id  uuid        not null references auth.users(id) on delete cascade,
  sender_role     text        not null check (sender_role in ('user', 'admin')),
  body            text        not null,
  created_at      timestamptz not null default now()
);

create index if not exists cm_thread_idx on course_messages(thread_id);
create index if not exists cm_sender_idx on course_messages(sender_user_id);

-- ── RLS ──────────────────────────────────────────────────────────────────────

alter table course_message_threads enable row level security;
alter table course_messages        enable row level security;

-- Users can read their own threads
create policy if not exists "cmt_select_own"
  on course_message_threads for select
  using (auth.uid() = user_id);

-- Admins can read all threads
create policy if not exists "cmt_select_admin"
  on course_message_threads for select
  using (exists (
    select 1 from profiles where id = auth.uid() and role = 'ADMIN'
  ));

-- Users can create a thread for themselves (if not banned)
create policy if not exists "cmt_insert_own"
  on course_message_threads for insert
  with check (
    auth.uid() = user_id
    and not exists (
      select 1 from profiles where id = auth.uid() and is_banned = true
    )
  );

-- Users can read messages in their own threads
create policy if not exists "cm_select_own_thread"
  on course_messages for select
  using (exists (
    select 1 from course_message_threads t
    where t.id = thread_id and t.user_id = auth.uid()
  ));

-- Admins can read all messages
create policy if not exists "cm_select_admin"
  on course_messages for select
  using (exists (
    select 1 from profiles where id = auth.uid() and role = 'ADMIN'
  ));

-- Users can post messages in their own threads (if not banned)
create policy if not exists "cm_insert_own"
  on course_messages for insert
  with check (
    sender_user_id = auth.uid()
    and sender_role = 'user'
    and not exists (
      select 1 from profiles where id = auth.uid() and is_banned = true
    )
    and exists (
      select 1 from course_message_threads t
      where t.id = thread_id and t.user_id = auth.uid()
    )
  );

-- Admins can post reply messages in any thread
create policy if not exists "cm_insert_admin"
  on course_messages for insert
  with check (
    sender_user_id = auth.uid()
    and sender_role = 'admin'
    and exists (
      select 1 from profiles where id = auth.uid() and role = 'ADMIN'
    )
  );
