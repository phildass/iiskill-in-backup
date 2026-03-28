#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# scripts/rollback.sh — Restore the last timestamped backup of nginx + PM2 configs
#
# Usage:
#   sudo bash scripts/rollback.sh               # restore latest backup
#   sudo bash scripts/rollback.sh 20260328_1430 # restore specific timestamp
#
# Backups are created by deploy-all.sh before every deploy and stored in:
#   /var/backups/iiskills/<YYYYMMDD_HHMM>/
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

BACKUP_DIR="/var/backups/iiskills"
NGINX_CONF_DIR="/etc/nginx/sites-available"
NGINX_ENABLED_DIR="/etc/nginx/sites-enabled"
DEPLOY_PATH="${DEPLOY_PATH:-/srv/iiskills-in}"
ECOSYSTEM_FILE="$DEPLOY_PATH/ecosystem.config.js"

# ── Resolve backup timestamp ──────────────────────────────────────────────────
if [[ "${1:-}" != "" ]]; then
  STAMP="$1"
  RESTORE_DIR="$BACKUP_DIR/$STAMP"
else
  # Find the most recent backup
  RESTORE_DIR=$(find "$BACKUP_DIR" -maxdepth 1 -mindepth 1 -type d | sort | tail -n 1)
  STAMP=$(basename "$RESTORE_DIR")
fi

if [[ ! -d "$RESTORE_DIR" ]]; then
  echo "❌  Backup not found: $RESTORE_DIR"
  echo "   Available backups:"
  ls "$BACKUP_DIR" 2>/dev/null || echo "   (none)"
  exit 1
fi

echo "════════════════════════════════════════════════════════════"
echo "  iiskills.in Rollback — restoring backup: $STAMP"
echo "════════════════════════════════════════════════════════════"

# ── Restore nginx config ──────────────────────────────────────────────────────
if [[ -f "$RESTORE_DIR/nginx/iiskills.in.conf" ]]; then
  echo "▶  Restoring nginx config..."
  cp "$RESTORE_DIR/nginx/iiskills.in.conf" "$NGINX_CONF_DIR/iiskills.in"
  # Re-create symlink in sites-enabled if it doesn't exist
  if [[ ! -L "$NGINX_ENABLED_DIR/iiskills.in" ]]; then
    ln -sf "$NGINX_CONF_DIR/iiskills.in" "$NGINX_ENABLED_DIR/iiskills.in"
  fi
  echo "   → nginx config restored"
fi

# ── Restore ecosystem.config.js ───────────────────────────────────────────────
if [[ -f "$RESTORE_DIR/ecosystem.config.js" ]]; then
  echo "▶  Restoring ecosystem.config.js..."
  cp "$RESTORE_DIR/ecosystem.config.js" "$ECOSYSTEM_FILE"
  echo "   → ecosystem.config.js restored"
fi

# ── Validate nginx config ─────────────────────────────────────────────────────
echo "▶  Validating nginx config..."
if ! nginx -t 2>&1; then
  echo "❌  Nginx config is invalid after rollback — aborting reload"
  exit 1
fi
echo "   → nginx config is valid"

# ── Reload nginx ──────────────────────────────────────────────────────────────
echo "▶  Reloading nginx..."
systemctl reload nginx
echo "   → nginx reloaded"

# ── Reload PM2 ────────────────────────────────────────────────────────────────
echo "▶  Reloading PM2 from restored ecosystem config..."
pm2 reload "$ECOSYSTEM_FILE" --update-env
pm2 save
echo "   → PM2 reloaded"

echo ""
echo "════════════════════════════════════════════════════════════"
echo "  ✅  Rollback to $STAMP complete"
echo "════════════════════════════════════════════════════════════"
