# iiskills-in — Clean Architecture

## Overview

**iiskills-in** is a Turborepo monorepo hosting multiple Next.js 15 applications that together form the iiskills.in skilling platform.  
This document defines the canonical architecture and is the source-of-truth for all design decisions.

---

## Monorepo Layout

```
iiskills-in/
├── apps/
│   ├── main/              # Portal — auth, dashboard, checkout, certificates, admin
│   ├── learn-ai/          # AI course sub-app (paid)
│   ├── learn-chemistry/   # Chemistry course sub-app (free)
│   ├── learn-developer/   # Developer course sub-app (paid)
│   ├── learn-geography/   # Geography course sub-app (free)
│   ├── learn-management/  # Management course sub-app (paid)
│   ├── learn-math/        # Math course sub-app (free)
│   ├── learn-physics/     # Physics course sub-app (free)
│   ├── learn-pr/          # PR course sub-app (paid)
│   ├── learn-apt/         # Aptitude sub-app (free)
│   └── web/               # Admin content manager
├── packages/
│   ├── ui/                # Shared React components (Navbar, PaywallUI, …)
│   ├── hooks/             # useUser + UserProvider
│   ├── access/            # useAccess + AccessGuard + AccessProvider
│   └── content/           # Lesson data (JSON, 2 400 lessons)
├── supabase/
│   ├── migrations/        # Ordered SQL migration files — applied via Supabase CLI
│   └── seed.sql           # Initial seed data (dev/staging only)
└── docs/                  # Architecture, database, payments, entitlements docs
```

---

## Data Access Patterns

### Server-side (Route Handlers / Server Components in `apps/main`)

Use the **service-role Supabase client** (bypasses RLS) for trusted operations:

- Webhook processing (payments, entitlements)
- Certificate issuance (admin only)
- Admin stats APIs

```ts
import { createClient } from '@supabase/supabase-js';
const adminClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

Use the **SSR Supabase client** (respects RLS) for user-scoped reads:

- `/api/me` — read current user session + entitlements
- `/api/certificates` — read user's own certificates
- `/api/entitlement` — check user access

```ts
import { createServerSupabaseClient } from '@/app/lib/supabase-server';
const supabase = await createServerSupabaseClient();
```

### Client-side

Client components **never** access Supabase directly.  
They call `/api/*` endpoints which use the server-side clients above.

---

## Auth & Roles Strategy

### Chosen approach: `profiles` table + Supabase JWT

Roles are stored in a `profiles` table (one row per `auth.users` user).  
The `/api/me` route reads the profile and returns the canonical `AppUser` shape.

```sql
profiles (
  id        uuid primary key references auth.users,
  role      text not null default 'STUDENT',  -- 'STUDENT' | 'ADMIN'
  full_name text,
  phone     text,
  state     text,
  created_at timestamptz default now()
)
```

**Why not JWT custom claims?**  
Custom claims require a Supabase Edge Function to set at sign-in time and are harder to update without re-issuing tokens.  A `profiles` table allows role changes to take effect on the next `/api/me` call.

### Admin routes protection

All `/admin/*` pages check role server-side in `middleware.ts`.  
Client-side redirects exist as UX shortcuts only, not as security gates.

---

## Entitlement Strategy

Entitlements are the **single source of truth** for paid access.

- Stored in Postgres `entitlements` table (see `supabase/migrations/004_entitlements.sql`).
- Written **only** by the webhook handler after payment capture.
- Read by `/api/me` (includes `entitledCourses[]` in the student user shape).
- `useAccess(courseId)` checks the entitledCourses list — no client-side Supabase calls.
- Admins bypass all entitlement checks (`unrestricted: true`).

---

## Payment Architecture ("Main owns payments")

- All payment initiation happens in `apps/main`.
- Sub-apps redirect to `https://iiskills.in/checkout?appId=...&courseId=...&returnUrl=...`.
- `apps/main` creates the Razorpay order and renders the checkout page.
- After success, the webhook handler (not the redirect) grants entitlements.
- Sub-apps never implement payment logic.

---

## Certificate Architecture

- Certificates are issued by admins via `/api/admin/issue-certificate`.
- Stored in `certificates` table with a globally unique `certificate_no`.
- `/certificates` page — user's own certificates (authenticated).
- `/verify/[certificateNo]` — public verification endpoint.
- PDF download generated client-side using `window.print()` with a print-only CSS layout.

---

## Package Responsibilities

| Package | Responsibility |
|---------|---------------|
| `@iiskills/hooks` | `useUser()` + `UserProvider` — single `/api/me` fetch |
| `@iiskills/access` | `useAccess()` + `AccessGuard` + `AccessProvider` — paywall logic |
| `@iiskills/ui` | `Navbar`, `PaywallUI`, `CourseCard`, `LessonViewer`, `TriLevelLandingPage` |
| `@iiskills/content` | Static lesson/course data |

---

## Environment Variables

See `.env.example` for the full list.  
Key groups:
- `NEXT_PUBLIC_SUPABASE_*` — Supabase project (public)
- `SUPABASE_SERVICE_ROLE_KEY` — server-only, bypasses RLS
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — server-only
- `RAZORPAY_WEBHOOK_SECRET` — server-only, for HMAC verification
- `ADMIN_PASSWORD` — admin login gate
