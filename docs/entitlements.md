# Entitlements

## Overview

An **entitlement** is the record that grants a user access to a paid course.  
It is the single source of truth for all paid-content access decisions.

---

## Data Model

```sql
entitlements (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  app_id     text not null,             -- e.g. 'learn-ai'
  course_id  text,                      -- optional sub-course within the app
  source     text not null,             -- 'payment' | 'admin_grant'
  payment_id uuid references payments(id),
  starts_at  timestamptz not null default now(),
  ends_at    timestamptz,               -- null = lifetime access
  created_at timestamptz not null default now()
)
```

---

## How Entitlements Are Created

| Source | Who creates it | When |
|--------|---------------|------|
| `payment` | Razorpay webhook handler | After `payment.captured` event |
| `admin_grant` | Admin via `/api/admin/entitlements` | Manual grant |

Entitlements are **never** created by client-side code.

---

## How Entitlements Are Checked

1. `GET /api/me` — returns `{ user: { entitledCourses: ['learn-ai', ...] } }`.
2. `useAccess(courseId)` in `@iiskills/access` checks this list client-side.
3. `AccessGuard` wraps paid content and shows `PaywallUI` when not entitled.
4. `GET /api/entitlement?appId=learn-ai` — server-side check (used by health checks and paid pages).

---

## RLS Policies

```sql
-- Users can read their own entitlements
CREATE POLICY "user_read_own_entitlements"
  ON entitlements FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role can insert/update/delete (webhooks use service role key)
-- No INSERT/UPDATE/DELETE policies for authenticated/anon roles
```

---

## Admin Grants

Admins can grant entitlements from the admin panel or directly via:

```
POST /api/admin/entitlements
{ "userId": "...", "appId": "learn-ai", "source": "admin_grant" }
```

This endpoint requires the `ADMIN` role (server-side check).

---

## Expiry

- `ends_at = null` means lifetime access.
- `ends_at` in the future means time-limited access (e.g. 30-day subscription).
- The `/api/me` route filters out expired entitlements before returning them.
