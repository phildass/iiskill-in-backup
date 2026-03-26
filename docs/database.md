# Database — iiskills-in

iiskills-in tracks all database schema changes as **SQL migration files committed to this repo**.

---

## Migration Strategy

We use **Option A: `supabase/migrations/*.sql`** with the Supabase CLI.

Migration files are named `NNN_<description>.sql` (e.g. `001_profiles.sql`).  
They are applied in ascending numeric order and are idempotent where possible.

---

## Applying Migrations

### Prerequisites

```bash
# Install Supabase CLI (macOS/Linux)
brew install supabase/tap/supabase
# or
npm install -g supabase
```

### Link to your Supabase project

```bash
supabase login          # authenticate with your Supabase account
supabase link --project-ref octgncmruhsbrxpxrkzl
```

### Apply all pending migrations

```bash
supabase db push
```

This applies every file in `supabase/migrations/` that hasn't been applied yet.

### Applying manually (psql / SQL editor)

If you prefer, copy-paste each `supabase/migrations/*.sql` file into the Supabase SQL editor
(Dashboard → SQL Editor) in numeric order.

---

## Tables

### `profiles`

One row per Supabase Auth user.  Stores display name, phone, state, and role.

```sql
-- migration: 001_profiles.sql
```

### `certificates`

Issued certificates. Publicly verifiable by `certificate_no`.

```sql
-- migration: 002_certificates.sql
```

### `payment_events`

Raw Razorpay webhook event log.  Immutable, append-only.

```sql
-- migration: 003_payments.sql
```

### `payments`

Normalised payment record created after a successful Razorpay capture.

```sql
-- migration: 003_payments.sql
```

### `entitlements`

Access grants for paid courses. Written only by the webhook handler.

```sql
-- migration: 004_entitlements.sql
```

---

## Row-Level Security (RLS)

RLS is **enabled** on every table.  The service-role key (used server-side only) bypasses RLS.

| Table | User can SELECT | User can INSERT | User can UPDATE |
|-------|----------------|----------------|----------------|
| `profiles` | Own row only | No (server only) | Own row only |
| `certificates` | Own rows only | No (admin only) | No |
| `payment_events` | No | No (server only) | No |
| `payments` | Own rows only | No (server only) | No |
| `entitlements` | Own rows only | No (server only) | No |

Public (unauthenticated) users may SELECT limited columns from `certificates` for the `/verify` endpoint — this is handled by the server-side `/api/certificates/verify/[certificateNo]` route using the service role key.

---

## Seed Data

`supabase/seed.sql` contains sample data for local development and staging.  
It is **not** applied to production automatically.

To apply the seed locally:

```bash
supabase db reset   # resets local DB and re-applies migrations + seed
```
