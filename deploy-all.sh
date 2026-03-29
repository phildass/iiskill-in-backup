#!/usr/bin/env bash
set -Eeuo pipefail
IFS=$'\n\t'

# ============================================================
# iiskills.in VPS deploy (Yarn workspaces monorepo apps/*) + PM2 + nginx
# - Creates a timestamped backup of nginx + PM2 configs before any change
# - Updates repo
# - Stops PM2 apps (best-effort)
# - DISABLES nginx sites for iiskills.in by removing symlinks from sites-enabled ONLY
# - Yarn install at repo root
# - Builds apps via yarn workspaces (from repo root)
# - Starts PM2 apps via ecosystem.config.js (next start, fixed ports)
# - Preflight: local curl health checks per port before re-enabling nginx
# - Saves PM2 process list (assumes pm2 startup already set)
# - Final health summary: OK/FAIL per app
# ============================================================

# Better default: repo is wherever this script lives (still overrideable via env)
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="${REPO_DIR:-$SCRIPT_DIR}"
BRANCH="${BRANCH:-main}"

APPS_DIR="${APPS_DIR:-apps}"

NGINX_SITES_AVAILABLE="${NGINX_SITES_AVAILABLE:-/etc/nginx/sites-available}"
NGINX_SITES_ENABLED="${NGINX_SITES_ENABLED:-/etc/nginx/sites-enabled}"
DOMAIN_ROOT="iiskills.in"

NODE_ENV="${NODE_ENV:-production}"

# Backup directory for timestamped pre-deploy snapshots
BACKUP_BASE="/var/backups/iiskills"

# If your workspaces are named like "@iiskills/main", "@iiskills/learn-math", etc:
WORKSPACE_PREFIX="${WORKSPACE_PREFIX:-@iiskills}"

log() { printf "\n[%s] %s\n" "$(date -u +'%Y-%m-%dT%H:%M:%SZ')" "$*"; }
die() { echo "ERROR: $*" >&2; exit 1; }

require_cmd() { command -v "$1" >/dev/null 2>&1 || die "Missing required command: $1"; }

sudo_if_needed() { if [[ "${EUID}" -ne 0 ]]; then sudo "$@"; else "$@"; fi; }

# Non-interactive confirm (no typing required)
confirm_danger() {
  cat >&2 <<'EOF'

DANGER:
You asked to DISABLE nginx sites for:
- iiskills.in
- *.iiskills.in

This script will REMOVE matching symlinks/files from:
- /etc/nginx/sites-enabled

It will NOT delete anything from:
- /etc/nginx/sites-available

Auto-confirm enabled: continuing without prompt.
EOF
}

# ----------------------------
# App -> port map
# Canonical source: ecosystem.config.js + nginx/iiskills.in.conf
# ----------------------------
declare -A PORTS=(
  ["main"]="3000"
  ["web"]="3001"
  ["learn-ai"]="3003"
  ["learn-chemistry"]="3005"
  ["learn-developer"]="3006"
  ["learn-geography"]="3007"
  ["learn-management"]="3008"
  ["learn-math"]="3009"
  ["learn-physics"]="3010"
  ["learn-pr"]="3011"
  ["learn-apt"]="3012"
)

# Build PORTS_REGEX dynamically from the PORTS map so it never goes stale.
_ports_joined=$(printf '%s|' "${PORTS[@]}")
PORTS_REGEX=":${_ports_joined%|}\b"
unset _ports_joined

# Workspace name for each app directory
declare -A WORKSPACE_NAME=(
  ["main"]="main"
  ["web"]="web"
  ["learn-ai"]="learn-ai"
  ["learn-chemistry"]="learn-chemistry"
  ["learn-developer"]="learn-developer"
  ["learn-geography"]="learn-geography"
  ["learn-management"]="learn-management"
  ["learn-math"]="learn-math"
  ["learn-physics"]="learn-physics"
  ["learn-pr"]="learn-pr"
  ["learn-apt"]="learn-apt"
)

ORDER=(
  "main"
  "web"
  "learn-ai"
  "learn-chemistry"
  "learn-developer"
  "learn-geography"
  "learn-management"
  "learn-math"
  "learn-physics"
  "learn-pr"
  "learn-apt"
)

# PM2 process names as defined in ecosystem.config.js.
PM2_APP_NAMES=(
  "main"
  "web"
  "learn-ai"
  "learn-chemistry"
  "learn-developer"
  "learn-geography"
  "learn-management"
  "learn-math"
  "learn-physics"
  "learn-pr"
  "learn-apt"
)

# ----------------------------
# Start
# ----------------------------
require_cmd git
require_cmd yarn
require_cmd pm2
require_cmd nginx
require_cmd curl

confirm_danger

log "cd ${REPO_DIR}"
cd "${REPO_DIR}"

# ── TIMESTAMPED BACKUP ────────────────────────────────────────────────────────
# Create a backup of the current nginx conf + ecosystem.config.js before
# making any changes. Used by scripts/rollback.sh.
STAMP="$(date -u +'%Y%m%d_%H%M%S')"
BACKUP_DIR="${BACKUP_BASE}/${STAMP}"
log "Creating pre-deploy backup → ${BACKUP_DIR}"
sudo_if_needed mkdir -p "${BACKUP_DIR}/nginx"
# Backup nginx config (if it exists)
if [[ -f "${NGINX_SITES_AVAILABLE}/iiskills.in" ]]; then
  sudo_if_needed cp "${NGINX_SITES_AVAILABLE}/iiskills.in" "${BACKUP_DIR}/nginx/iiskills.in.conf"
elif [[ -f "${NGINX_SITES_AVAILABLE}/iiskills.in.conf" ]]; then
  sudo_if_needed cp "${NGINX_SITES_AVAILABLE}/iiskills.in.conf" "${BACKUP_DIR}/nginx/iiskills.in.conf"
fi
# Backup ecosystem config
if [[ -f "${REPO_DIR}/ecosystem.config.js" ]]; then
  sudo_if_needed cp "${REPO_DIR}/ecosystem.config.js" "${BACKUP_DIR}/ecosystem.config.js"
fi
log "Rollback: sudo bash scripts/rollback.sh ${STAMP}"

log "Updating repo to origin/${BRANCH}"
git fetch --prune origin
git checkout "${BRANCH}"
git reset --hard "origin/${BRANCH}"

log "Stopping PM2 apps (targeted, best-effort — preserves aienter.in and any other non-iiskills process)"
for pm2_name in "${PM2_APP_NAMES[@]}"; do
  pm2 stop "${pm2_name}" >/dev/null 2>&1 || true
done

# ── PORT CONFLICT PRE-CHECK ───────────────────────────────────────────────────
# Before we try to bind our apps, verify none of the assigned ports are already
# held by a non-iiskills process (e.g. aienter.in on port 3002).
# This catches misconfigurations early — before a failed `next start` silently
# falls back and serves wrong content.
log "Pre-deploy port conflict check (ensuring iiskills ports are free)"
PORT_CONFLICT=0
for app in "${ORDER[@]}"; do
  port="${PORTS[$app]}"
  # Use ss (preferred) or netstat to check if the port is already bound.
  if command -v ss &>/dev/null; then
    _owner=$(ss -tulpn 2>/dev/null | grep ":${port} " | awk '{print $NF}' || true)
  else
    _owner=$(netstat -tulpn 2>/dev/null | grep ":${port} " | awk '{print $NF}' || true)
  fi
  if [[ -n "${_owner}" ]]; then
    log "  ⚠️  Port ${port} (${app}) is already in use: ${_owner}"
    log "     If this is aienter.in, update PORTS[${app}] to a free port and re-deploy."
    PORT_CONFLICT=1
  else
    log "  ✅  Port ${port} (${app}) is free"
  fi
done
if [[ "${PORT_CONFLICT}" -eq 1 ]]; then
  log "ERROR: One or more iiskills ports are already occupied by another process."
  log "       Aborting deploy to prevent serving wrong content."
  log "       Fix: choose free ports in the PORTS map and update ecosystem.config.js."
  exit 1
fi

log "Disabling nginx sites for *${DOMAIN_ROOT} (remove from sites-enabled ONLY)"
# Safer than matching everything: only remove entries in sites-enabled.
sudo_if_needed bash -c "rm -f '${NGINX_SITES_ENABLED}'/*'${DOMAIN_ROOT}'* 2>/dev/null || true"

log "nginx config test (after disabling sites)"
sudo_if_needed nginx -t

log "Reloading nginx"
# Use reload so nginx keeps running even if no sites remain enabled.
sudo_if_needed nginx -s reload

log "Root install (non-immutable; allows lockfile changes if needed)"
# NOTE: Using --immutable/--frozen-lockfile will fail if yarn.lock would change.
# If you want strict deploys, fix/commit yarn.lock in git and switch back to --immutable.
yarn install

log "Creating node_modules symlinks — Turborepo bridge (apps/{app}/node_modules → root node_modules)"
# Next.js file tracing must be able to follow workspace-package symlinks
# (e.g. @iiskills/access) from each app directory.  Yarn 4 hoists everything to the
# root node_modules; the per-app symlink gives Next.js a local node_modules to trace
# from.
for app in "${ORDER[@]}"; do
  target="${REPO_DIR}/apps/${app}/node_modules"
  if [[ -L "${target}" ]]; then
    # Already a symlink — refresh it
    ln -sfn "${REPO_DIR}/node_modules" "${target}"
    log "  Refreshed apps/${app}/node_modules → ${REPO_DIR}/node_modules"
  elif [[ ! -e "${target}" ]]; then
    # Does not exist — create it
    ln -s "${REPO_DIR}/node_modules" "${target}"
    log "  Created  apps/${app}/node_modules → ${REPO_DIR}/node_modules"
  else
    # Real directory created by Yarn — leave it alone; Yarn knows best
    log "  Skipping apps/${app}/node_modules (real directory — not replacing with symlink)"
  fi
done

log "Hard-reset: clearing apps/main/.next to avoid stale standalone build cache"
rm -rf "${REPO_DIR}/apps/main/.next"

log "Favicon sync: copying apps/main/public/favicon.ico into every apps/learn-*/public/"
MAIN_FAVICON="${REPO_DIR}/apps/main/public/favicon.ico"
if [[ -f "${MAIN_FAVICON}" ]]; then
  for learn_app_dir in "${REPO_DIR}"/apps/learn-*/; do
    public_dir="${learn_app_dir}public"
    mkdir -p "${public_dir}"
    cp "${MAIN_FAVICON}" "${public_dir}/favicon.ico"
    log "  Copied favicon.ico → ${public_dir}/favicon.ico"
  done
else
  log "  WARNING: ${MAIN_FAVICON} not found — skipping favicon sync"
fi

log "Build apps one-by-one (Yarn workspaces)"
for app in "${ORDER[@]}"; do
  ws="${WORKSPACE_PREFIX}/${WORKSPACE_NAME[$app]}"
  log "Building workspace ${ws}"
  NODE_ENV="${NODE_ENV}" yarn workspace "${ws}" run build
done

log "Symlinking each app's static assets to /var/www/html/_next/static/<app>"
sudo_if_needed mkdir -p /var/www/html/_next/static
for app in "${ORDER[@]}"; do
  static_src="${REPO_DIR}/apps/${app}/.next/static"
  static_dst="/var/www/html/_next/static/${app}"
  if [[ -d "${static_src}" ]]; then
    sudo_if_needed ln -sfn "${static_src}" "${static_dst}"
    log "  Linked ${static_src} → ${static_dst}"
  else
    log "  Skipping ${app}: ${static_src} not found (app may not produce .next/static)"
  fi
done

log "Start/reload PM2 apps via ecosystem.config.js (targeted — aienter.in is NOT in this config)"

# ── Load runtime secrets ───────────────────────────────────────────────────
# Source the secrets file so that PM2 can inject server-only env vars (e.g.
# ADMIN_PASSWORD) into each app process via ecosystem.config.js.
#
# Default location: /srv/skills.env
# Override:         SECRETS_FILE=/path/to/your.env sudo bash deploy-all.sh
#
# The file must NEVER be committed to git.  It should be:
#   - owned by the deploy user, mode 600
#   - a plain KEY=VALUE file (no `export`, no quotes required)
#   - located outside the repo directory to avoid accidental git-add
#
# Skills.env format (mirrors .env.example):
#   ADMIN_PASSWORD=your-strong-password
#   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
#   PAYMENT_TOKEN_SECRET=your-payment-token-secret
#   RAZORPAY_KEY_ID=your-razorpay-key-id
#   RAZORPAY_KEY_SECRET=your-razorpay-key-secret
#   RAZORPAY_WEBHOOK_SECRET=your-webhook-secret
#
SECRETS_FILE="${SECRETS_FILE:-/srv/skills.env}"
if [[ -f "${SECRETS_FILE}" ]]; then
  log "Loading runtime secrets from ${SECRETS_FILE}"
  # set -a exports every subsequent variable assignment automatically.
  # shellcheck source=/dev/null
  set -a
  source "${SECRETS_FILE}"
  set +a
  # Log whether the critical admin secret is now available (never log the value).
  if [[ -n "${ADMIN_PASSWORD:-}" ]]; then
    log "  ✅  ADMIN_PASSWORD is set — admin login will work after pm2 reload"
  else
    log "  ⚠️  ADMIN_PASSWORD is NOT set in ${SECRETS_FILE} — admin login will return 'Server misconfigured'"
  fi
else
  log "WARNING: ${SECRETS_FILE} not found — server-only secrets (ADMIN_PASSWORD, etc.) will NOT be injected."
  log "  → Create ${SECRETS_FILE} with your secrets (see .env.example for the required keys)."
  log "  → Without it, ADMIN_PASSWORD is unset: admin login returns 'Server misconfigured'."
  log "  → Override path with: SECRETS_FILE=/path/to/your.env bash deploy-all.sh"
fi

# pm2 reload does a graceful zero-downtime reload for apps already in PM2's list.
# If any app is not yet registered (first-ever deploy), fall back to pm2 start for
# that config so it gets added.  This never touches processes outside ecosystem.config.js.
DEPLOY_PATH="${REPO_DIR}" pm2 reload "${REPO_DIR}/ecosystem.config.js" --update-env 2>/dev/null \
  || DEPLOY_PATH="${REPO_DIR}" pm2 start "${REPO_DIR}/ecosystem.config.js" --update-env

log "Saving PM2 process list (pm2 startup assumed already configured)"
pm2 save

# ── PREFLIGHT: local curl health check per port ───────────────────────────────
# Verify every app is actually responding before re-enabling nginx.
# A green PM2 status is not sufficient proof the server started successfully.
log "Preflight: local HTTP health checks (curl localhost:<port>/api/health)"
PREFLIGHT_PASS=1
CURL_FAILED="000"
declare -A PREFLIGHT_STATUS

# Wait for apps to start — up to 30 s with 5-second retries
PREFLIGHT_MAX_WAIT=30
PREFLIGHT_INTERVAL=5

for app in "${ORDER[@]}"; do
  port="${PORTS[$app]}"
  url="http://127.0.0.1:${port}/api/health"
  http_code="${CURL_FAILED}"
  elapsed=0
  while [[ "${elapsed}" -lt "${PREFLIGHT_MAX_WAIT}" ]]; do
    http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "${url}" 2>/dev/null || echo "${CURL_FAILED}")
    if [[ "${http_code}" == "200" ]]; then
      break
    fi
    sleep "${PREFLIGHT_INTERVAL}"
    elapsed=$(( elapsed + PREFLIGHT_INTERVAL ))
  done
  if [[ "${http_code}" == "200" ]]; then
    PREFLIGHT_STATUS[$app]="OK  (${http_code})"
    log "  ✅  ${app}:${port} → ${http_code}"
  else
    PREFLIGHT_STATUS[$app]="FAIL (${http_code})"
    log "  ⚠️  ${app}:${port} → ${http_code} — app did not respond within ${PREFLIGHT_MAX_WAIT}s"
    PREFLIGHT_PASS=0
  fi
done

if [[ "${PREFLIGHT_PASS}" -eq 0 ]]; then
  log "WARNING: some apps did not pass preflight health checks."
  log "Checking PM2 logs for errors:"
  pm2 logs --nostream --lines 20 2>/dev/null || true
  log "Continuing deploy — nginx will only route traffic to healthy backends."
fi

log "Re-enabling nginx site and reloading"
sudo_if_needed ln -sf "${NGINX_SITES_AVAILABLE}/iiskills.in.conf" \
  "${NGINX_SITES_ENABLED}/iiskills.in.conf" 2>/dev/null \
  || sudo_if_needed ln -sf "${NGINX_SITES_AVAILABLE}/iiskills.in" \
    "${NGINX_SITES_ENABLED}/iiskills.in" 2>/dev/null \
  || true
sudo_if_needed nginx -t
sudo_if_needed nginx -s reload

# ── PORT VALIDATION ───────────────────────────────────────────────────────────
log "Port validation — verifying key ports are actually listening"
# A 'green' PM2 status is not sufficient proof the server started successfully.
# Use whichever of netstat / ss is available and grep for iiskills ports.
if command -v netstat &>/dev/null; then
  _port_listening=$(netstat -tulpn 2>/dev/null | grep -E "${PORTS_REGEX}" || true)
else
  _port_listening=$(ss -tulpn 2>/dev/null | grep -E "${PORTS_REGEX}" || true)
fi
if [[ -n "${_port_listening}" ]]; then
  echo "${_port_listening}"
else
  log "WARNING: no iiskills ports are currently listening — check pm2 logs with: pm2 logs --nostream"
fi
unset _port_listening

# ── FINAL HEALTH SUMMARY ──────────────────────────────────────────────────────
log "Done. Final health summary:"
echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║           iiskills.in Deploy Health Summary                  ║"
printf "║  Deploy timestamp: %-43s║\n" "${STAMP}"
echo "╠══════════════════════════════════════════════════════════════╣"
printf "║  %-25s  %-8s  %-22s║\n" "APP" "PORT" "PREFLIGHT"
echo "╠══════════════════════════════════════════════════════════════╣"
for app in "${ORDER[@]}"; do
  port="${PORTS[$app]}"
  status="${PREFLIGHT_STATUS[$app]:-UNKNOWN}"
  printf "║  %-25s  %-8s  %-22s║\n" "${app}" "${port}" "${status}"
done
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║  PM2 Status (below) + nginx: reloaded                       ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""
pm2 ls

if [[ "${PREFLIGHT_PASS}" -eq 0 ]]; then
  echo ""
  echo "⚠️  WARNING: One or more apps failed preflight health check."
  echo "   Check: pm2 logs --nostream"
  echo "   Rollback: sudo bash scripts/rollback.sh ${STAMP}"
else
  echo ""
  echo "✅  All apps passed preflight health checks."
  echo "   Backup saved: ${BACKUP_DIR}"
fi

# ── ROUTE SMOKE CHECKS ────────────────────────────────────────────────────────
# Verify key user-facing routes return HTTP 200 and do not contain
# known error patterns. Run only when ALL preflight checks passed to avoid
# wasting time on an unhealthy cluster.
#
# Checks the following route categories per course app:
#   /sample       — free-preview sample lesson (always accessible, no paywall)
#   /curriculum   — full lesson listing (where available)
#
# Add /api/payment/initiate and /continue routes as POST checks if a tool
# capable of authenticated POST requests is available (curl with cookie auth).
if [[ "${PREFLIGHT_PASS}" -eq 1 ]]; then
  log "Route smoke checks (public routes on deployed subdomains)"

  SMOKE_PASS=1
  declare -A SMOKE_ROUTES=(
    # Sample lessons — always accessible without login
    ["learn-ai/sample"]="https://learn-ai.iiskills.in/sample"
    ["learn-chemistry/sample"]="https://learn-chemistry.iiskills.in/sample"
    ["learn-developer/sample"]="https://learn-developer.iiskills.in/sample"
    ["learn-geography/sample"]="https://learn-geography.iiskills.in/sample"
    ["learn-management/sample"]="https://learn-management.iiskills.in/sample"
    ["learn-math/sample"]="https://learn-math.iiskills.in/sample"
    ["learn-physics/sample"]="https://learn-physics.iiskills.in/sample"
    ["learn-pr/sample"]="https://learn-pr.iiskills.in/sample"
    # Curriculum pages — lesson listings
    ["learn-chemistry/curriculum"]="https://learn-chemistry.iiskills.in/curriculum"
    ["learn-developer/curriculum"]="https://learn-developer.iiskills.in/curriculum"
    ["learn-geography/curriculum"]="https://learn-geography.iiskills.in/curriculum"
    ["learn-management/curriculum"]="https://learn-management.iiskills.in/curriculum"
    ["learn-math/curriculum"]="https://learn-math.iiskills.in/curriculum"
    ["learn-physics/curriculum"]="https://learn-physics.iiskills.in/curriculum"
    ["learn-pr/curriculum"]="https://learn-pr.iiskills.in/curriculum"
    # Main site live course routes
    ["main/courses"]="https://iiskills.in/courses"
  )

  for route_key in "${!SMOKE_ROUTES[@]}"; do
    url="${SMOKE_ROUTES[$route_key]}"
    http_code=$(curl -s -o /tmp/smoke_body.html -w "%{http_code}" --max-time 10 "${url}" 2>/dev/null || echo "000")
    if [[ "${http_code}" == "200" ]] && ! grep -q "Application error\|client-side exception" /tmp/smoke_body.html 2>/dev/null; then
      log "  ✅  ${route_key} → ${http_code}"
    elif [[ "${http_code}" == "200" ]]; then
      log "  ⚠️  ${route_key} → HTTP 200 but body contains error string"
      SMOKE_PASS=0
    else
      log "  ❌  ${route_key} → ${http_code} (expected 200)"
      SMOKE_PASS=0
    fi
  done
  rm -f /tmp/smoke_body.html

  if [[ "${SMOKE_PASS}" -eq 0 ]]; then
    echo ""
    echo "⚠️  WARNING: Some route smoke checks failed."
    echo "   Check nginx logs and pm2 logs for the affected apps."
  else
    echo ""
    echo "✅  All route smoke checks passed."
  fi
else
  log "Skipping route smoke checks — preflight health checks did not all pass."
fi

