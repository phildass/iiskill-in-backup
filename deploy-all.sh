#!/usr/bin/env bash
set -Eeuo pipefail
IFS=$'\n\t'

# ============================================================
# iiskills.in VPS deploy (Yarn workspaces monorepo apps/*) + PM2 + nginx
# - Updates repo
# - Stops PM2 apps (best-effort)
# - DISABLES nginx sites for iiskills.in by removing symlinks from sites-enabled ONLY
# - Yarn install at repo root
# - Builds apps via yarn workspaces (from repo root)
# - Starts PM2 apps via ecosystem.config.js (standalone server.js, fixed ports)
# - Saves PM2 process list (assumes pm2 startup already set)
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
  ["learn-ai"]="3002"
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

confirm_danger

log "cd ${REPO_DIR}"
cd "${REPO_DIR}"

log "Updating repo to origin/${BRANCH}"
git fetch --prune origin
git checkout "${BRANCH}"
git reset --hard "origin/${BRANCH}"

log "Stopping PM2 apps (targeted, best-effort — preserves aienter.in and any other non-iiskills process)"
for pm2_name in "${PM2_APP_NAMES[@]}"; do
  pm2 stop "${pm2_name}" >/dev/null 2>&1 || true
done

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
# Next.js standalone file tracing must be able to follow workspace-package symlinks
# (e.g. @iiskills/access) from each app directory.  Yarn 4 hoists everything to the
# root node_modules; the per-app symlink gives Next.js a local node_modules to trace
# from, and also gives the running server.js a direct resolution path.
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
# pm2 reload does a graceful zero-downtime reload for apps already in PM2's list.
# If any app is not yet registered (first-ever deploy), fall back to pm2 start for
# that config so it gets added.  This never touches processes outside ecosystem.config.js.
DEPLOY_PATH="${REPO_DIR}" pm2 reload "${REPO_DIR}/ecosystem.config.js" --update-env 2>/dev/null \
  || DEPLOY_PATH="${REPO_DIR}" pm2 start "${REPO_DIR}/ecosystem.config.js" --update-env

log "Saving PM2 process list (pm2 startup assumed already configured)"
pm2 save

log "Re-enabling nginx site and reloading"
sudo_if_needed ln -sf "${NGINX_SITES_AVAILABLE}/iiskills.in.conf" \
  "${NGINX_SITES_ENABLED}/iiskills.in.conf" 2>/dev/null || true
sudo_if_needed nginx -t
sudo_if_needed nginx -s reload

log "Done. Current PM2 status:"
pm2 ls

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
