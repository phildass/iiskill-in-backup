# iiskills.in — Deployment Guide

## Overview

iiskills.in is a **Yarn 4 Turborepo monorepo** with 11 Next.js apps deployed on a single VPS using **PM2** (process manager) and **nginx** (reverse proxy with TLS).

---

## Architecture

```
https://iiskills.in              → apps/main          (port 3000)
https://web.iiskills.in          → apps/web           (port 3001)
https://learn-ai.iiskills.in     → apps/learn-ai      (port 3002)
https://learn-chemistry.iiskills.in → apps/learn-chemistry (port 3005)
https://learn-developer.iiskills.in → apps/learn-developer (port 3006)
https://learn-geography.iiskills.in → apps/learn-geography (port 3007)
https://learn-management.iiskills.in → apps/learn-management (port 3008)
https://learn-math.iiskills.in   → apps/learn-math    (port 3009)
https://learn-physics.iiskills.in → apps/learn-physics (port 3010)
https://learn-pr.iiskills.in     → apps/learn-pr      (port 3011)
https://learn-apt.iiskills.in    → apps/learn-apt     (port 3012)
```

All apps run via `next start --port <PORT>` managed by PM2 using `ecosystem.config.js`.

---

## Required Environment Variables

Every app needs two types of env files:

### Committed (non-secret, in git): `.env.production`
Each app's `apps/<name>/.env.production` contains non-secret public config:

| Variable | Required | Example |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://iiskills.in` |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | `https://xxxx.supabase.co` |
| `NEXT_PUBLIC_APP_ID` | Yes | `main` (must match app directory name) |
| `NEXT_PUBLIC_COURSE_ID` | For learn-* apps | `learn-ai` |
| `SUPABASE_AUTH_REDIRECT_URL` | Yes | `https://iiskills.in/auth/callback` |
| `NODE_ENV` | Yes | `production` |

### NOT committed (secret, on VPS): `.env.production.local`
Create this file in each app directory on the VPS. **Never commit to git.**

| Variable | Required By | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | All apps | Supabase anonymous/public API key |
| `SUPABASE_SERVICE_ROLE_KEY` | `apps/main` API routes | Supabase service role key (admin) |
| `ADMIN_PASSWORD` | `apps/main` | Admin panel password |
| `RAZORPAY_KEY_ID` | `apps/main` | Razorpay payment key |
| `RAZORPAY_KEY_SECRET` | `apps/main` | Razorpay secret key |
| `RAZORPAY_WEBHOOK_SECRET` | `apps/main` | Razorpay webhook verification secret |

### CI/GitHub Actions Secrets
Set these in **Settings → Secrets → Actions**:

| Secret | Used By |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | CI build (`yarn build`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | CI build (`yarn build`) |

---

## Deployment

### Prerequisites (one-time server setup)
```bash
# Install Node.js 22, Yarn 4, PM2
node --version   # must be 22.x
corepack enable
pm2 startup      # configure PM2 to start on boot
```

### Normal Deploy
```bash
cd /srv/iiskills-in
sudo bash deploy-all.sh
```

The script will:
1. Create a timestamped backup of nginx + PM2 config in `/var/backups/iiskills/`
2. Pull latest `main` branch
3. `yarn install`
4. Build all 11 apps in order
5. Reload PM2 via `ecosystem.config.js`
6. Run preflight `curl localhost:<port>/api/health` checks per app
7. Re-enable nginx and reload
8. Print a final health summary

Running the script twice is **idempotent** — no duplicate symlinks or conflicting nginx entries.

### Rollback
```bash
# Restore the most recent backup
sudo bash scripts/rollback.sh

# Restore a specific timestamped backup
sudo bash scripts/rollback.sh 20260328_1430
```

---

## App Identity Guardrail

Each app has `NEXT_PUBLIC_APP_ID=<app-name>` in its `.env.production`. The `AppGuard` component (from `@iiskills/ui`) is optionally mounted in the root layout to log a console error at runtime if the env var is missing or mismatched.

This prevents the "wrong app showing on wrong subdomain" class of bugs.

---

## Health Checks

The `scripts/healthcheck-routes.json` file defines the canonical list of routes that must return HTTP 200 without "Application error" in the response body. This list is used by:
- `deploy-all.sh` (post-deploy preflight on internal ports)
- CI smoke tests (optional — check response on public URLs)

---

## Nginx Configuration

The nginx config is at `nginx/iiskills.in.conf`. It:
- Redirects HTTP → HTTPS for all subdomains
- Proxies each HTTPS subdomain to the correct localhost port
- Sets proper headers (`X-Real-IP`, `Host`, `Upgrade` for WebSocket)

The file is symlinked into `/etc/nginx/sites-enabled/`. The `deploy-all.sh` script manages this symlink.

**Do not create duplicate `server_name` blocks for the same hostname.** The single `nginx/iiskills.in.conf` file is the only source of truth for all iiskills.in vhosts.

---

## PM2 Configuration

`ecosystem.config.js` at the repo root defines all 11 processes. Each entry uses:
- `script: 'node_modules/.bin/next'`
- `args: 'start --port <PORT>'`
- `cwd: '<DEPLOY_PATH>/apps/<name>'`
- `env.NODE_ENV: 'production'`

All processes run `next start` — **no standalone server.js launchers**.

---

## Build Commands

```bash
yarn build           # Build all apps via Turborepo
yarn lint            # Lint all apps
yarn typecheck       # TypeScript type check all apps
```

Tests:
```bash
node --require tsx/cjs --test '__tests__/**/*.test.ts'
```
