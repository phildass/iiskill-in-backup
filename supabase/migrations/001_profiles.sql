-- ─────────────────────────────────────────────────────────────────────────────
-- 001_profiles.sql
-- User profile table — one row per auth.users entry.
-- Role values: 'STUDENT' (default) | 'ADMIN'
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  role       text        not null default 'STUDENT' check (role in ('STUDENT', 'ADMIN')),
  full_name  text,
  phone      text,
  state      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for fast role lookups
create index if not exists profiles_role_idx on profiles(role);

-- Auto-create a profile row when a new user signs up
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ── RLS ──────────────────────────────────────────────────────────────────────

alter table profiles enable row level security;

-- Users can read their own profile
create policy if not exists "profiles_select_own"
  on profiles for select
  using (auth.uid() = id);

-- Users can update their own non-role fields
create policy if not exists "profiles_update_own"
  on profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from profiles where id = auth.uid()));
