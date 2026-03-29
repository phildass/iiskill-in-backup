# iiskills.in — Update Log

This file tracks operational and product changes made on the server/repo so future work can be continued without repeating diagnostics.

> Conventions
- **Date/Time**: Use UTC timestamps where possible.
- **Scope**: Keep entries short and factual (commands run, config changed, outcome).
- **Sensitive data**: Never commit passwords, tokens, private URLs, or full stack traces that include secrets.

---

## 2026-03-29 (UTC)

### learn-ai.iiskills.in — 502 + wrong port + hero image investigation
- Symptom: `https://learn-ai.iiskills.in/` returned **502 Bad Gateway** (nginx error page).
- Found in nginx error log: `connect() failed (111: Connection refused)` while connecting to upstream `http://127.0.0.1:3002/...`.
- Confirmed via `sudo nginx -T`:
  - `server_name learn-ai.iiskills.in;` was proxying to `proxy_pass http://127.0.0.1:3002;`.
- Fix (server): updated `/etc/nginx/sites-enabled/iiskills.in.conf` to proxy `learn-ai.iiskills.in` → `127.0.0.1:3003` (align with repo + PM2 port map).
  - Reloaded nginx: `sudo nginx -t && sudo nginx -s reload`.
- Validation:
  - `curl -I http://127.0.0.1:3003/api/health` → **200 OK**.
  - Verified vhost routing:
    - `learn-ai.iiskills.in` → `127.0.0.1:3003`
    - `learn-pr.iiskills.in` → `127.0.0.1:3011`
- Static assets check:
  - Verified static symlink: `/var/www/html/_next/static/learn-ai` → `/root/iiskills-in/apps/learn-ai/.next/static`.
- Observed issue: learn-ai homepage *appeared* to show learn-pr hero/assets at one point (likely caching / runtime content mismatch during investigation).
  - Later server response showed learn-ai metadata and props in HTML stream (`appId: learn-ai`, AI title/description).
- PM2 / Next.js notes:
  - `pm2 describe learn-ai` showed Next start mode: `next start -p 3003`.
  - Attempted standalone start for learn-ai (`node .next/standalone/server.js`) caused PM2 `errored` because the file did not exist:
    - Error: `Cannot find module '/root/iiskills-in/apps/learn-ai/.next/standalone/server.js'`.
  - Action: revert learn-ai to ecosystem-managed start method (next start) rather than standalone until build output is confirmed.

### Next steps (planned for next session)
- Identify exact hero background asset URL used by learn-ai and confirm whether it is shared, cached, or incorrectly mapped.
- If content/hero mismatch persists, locate code path that selects hero image / courseId mapping for learn-ai vs learn-pr.
- Consider hardening deploy scripts so nginx config in `/etc/nginx/sites-available/` matches repo templates (prevents port drift like 3002 vs 3003).

---

## 2026-03-28 (UTC)

### Deployment / Infra
#### deploy-safe.sh verified and executed successfully
- Verified `/root/iiskills-in/deploy-safe.sh` contains:
  - `Reload nginx` log
  - `DEPLOY SAFE COMPLETE` log
- Ran `bash -n /root/iiskills-in/deploy-safe.sh` ✅
- Executed deploy:
  - `cd /root/iiskills-in`
  - `SKIP_GIT=1 ./deploy-safe.sh` ✅
- Output included: Local health checks → Reload nginx → DEPLOY SAFE COMPLETE

#### nginx service restored and confirmed healthy
- `nginx -t` ✅
- `systemctl status nginx` ✅ (active/running)
- Confirmed nginx listening on `0.0.0.0:80` and `0.0.0.0:443`.

#### PM2 runtime directory confirmed
- `pm2 describe main | sed -n '/cwd/,+3p'`
- Result: `main` running from `/root/iiskills-in/apps/main` ✅

### Routing + SSL (learn-*.iiskills.in)
#### Root cause: missing HTTPS vhosts for learn-* subdomains
- Symptoms: multiple `learn-*.iiskills.in` hosts served identical content over HTTPS.
- Findings (nginx):
  - Only `aienter.in` and `iiskills.in` 443 vhosts existed.
  - No `server_name learn-*.iiskills.in;` blocks on 443.

#### Root cause: SSL cert did not include learn-* subdomains
- Cert SAN check showed only: `iiskills.in`, `www.iiskills.in` ❌

#### Fix: issued wildcard cert for *.iiskills.in
- Ran:
  - `sudo certbot certonly --manual --preferred-challenges dns -d iiskills.in -d '*.iiskills.in'`
- Selected: `2 (Renew & replace)`
- Result ✅:
  - Cert: `/etc/letsencrypt/live/iiskills.in-0001/fullchain.pem`
  - Key:  `/etc/letsencrypt/live/iiskills.in-0001/privkey.pem`
  - Expires: **2026-06-26**
- Note: manual DNS certs do **NOT** auto-renew without hooks.
  - Reminder target: **2026-06-01** to renew.

#### Verification after fix
- Confirmed `https://learn-ai.iiskills.in/`, `https://learn-pr.iiskills.in/`, `https://learn-apt.iiskills.in/` all return **200** and distinct content (different `etag` / `content-length`).

---

## 2026-03-25 (UTC)

### PM2 + Next.js build troubleshooting (context leading into iiskills.in rebuild)
- Observed PM2 failures caused by ecosystem/config pointing to the wrong deploy path (expected `/srv/...`, repo moved to `/root/...`).
- Diagnosed missing standalone runtime artefacts (`.next/standalone/server.js`) and reviewed Next.js `output: 'standalone'` requirements.
- Clarified that:
  - Static-only apps should be served as static assets (nginx).
  - SSR/dynamic apps require a node server (PM2 / standalone output).

---

## 2026-03-23 (UTC)

### Strategic decision: rebuild platform (avoid inherited paywall/admin ghost bugs)
- Persistent admin paywall / entitlement bypass issues in prior iiskills.cloud monorepo drove decision to rebuild as iiskills.in.
- Temporary direction established in old stack: remove or bypass paywall/payment logic to unblock learning access, while planning a clean rebuild.

---

## 2026-03-11 to 2026-03-17 (UTC)

### Historical context (iiskills.cloud legacy debugging; informs iiskills.in requirements)
- Admin access loop diagnosed as missing `ADMIN_SESSION_SIGNING_KEY` in runtime env.
- Payment confirmation failures traced to DB constraint mismatch (`purchases_status_check` not accepting `'paid'`).
- Profile schema mismatches and RLS policies identified as sources of “failed to fetch profile” issues.
- Multiple iterations on environment file loading, PM2 restarts, and Supabase schema/policy alignment.

> Note: These items are background context from iiskills.cloud. The iiskills.in rebuild aims to replicate UI/UX while avoiding these legacy “ghost bug” paths.

---

## Product / Architecture Requirements (current target state for iiskills.in)

### Roles
- **Admin**
  - Signs in as admin → gets free/unrestricted access everywhere.
  - Admin section available after admin auth.
- **Registered user (free user)**
  - Must register/sign in to access free lessons.
  - Free courses: no certificates.
- **Paid user**
  - Pays for one or more paid courses/apps → gains access to those paid apps.
  - Paid courses: certificates enabled.
  - Dashboard shows paid status/badge and purchased apps.

### Paid apps + payment flow (clean architecture)
- Paid apps should show a **Pay Now** CTA.
- When user clicks **Pay Now**:
  - If not registered/logged in → prompt to register/login first (minimum details required).
  - If registered/logged in → redirect to `https://aienter.in/payments/iiskills`.
  - Payment page should be pre-filled using registered details (name/phone/email) and selected course/app.
  - After payment, aienter.in sends a token/callback to iiskills.in to authenticate the payment and grant access.
  - User returns to iiskills.in and is shown as **PAID USER**; dashboard reflects access.

### UI/UX parity requirement
- Use `iiskills.cloud/endbackup` as the source-of-truth for:
  - navigation structure
  - links and page inventory
  - layout/visual parity
- Implementation rule:
  - **Rewrite/recode** functionality (no cloning), to avoid inheriting legacy paywall/admin bugs.
- Target:
  - iiskills.in should look and feel the same or better than iiskills.cloud, but with a clean, bug-free architecture.

---

## Open Issues / Pending Work (as of 2026-03-28)

### P0 — Auth broken in main
- Register / Login / Logout show: **"Something went wrong.... signal"**
- Must recreate auth logic from endbackup with clean code and correct env/config handling.

### P1 — Admin password/API returns 500
- Admin password path still failing; needs log-driven root cause fix.

### P1 — Paid/free labels wrong (learn-pr, learn-management)
- Paid courses showing as free; must align data mapping and UI with source-of-tr
