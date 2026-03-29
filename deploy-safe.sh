#!/usr/bin/env bash
set -Eeuo pipefail
IFS=$'\n\t'

# ============================================================
# deploy-safe.sh — cache-busting wrapper around deploy-all.sh
#
# Wipes the Next.js standalone build cache for every app before
# delegating to deploy-all.sh.  Use this whenever you:
#   • Update .env / skills.env (env vars are baked into the build)
#   • See stale UI after a git pull
#   • Get unexplained 500 errors that disappear after a hard rebuild
#
# Usage:
#   ./deploy-safe.sh                        # full clean + deploy
#   SKIP_GIT=1 ./deploy-safe.sh             # skip git pull (already done)
#   APPS="main" ./deploy-safe.sh            # wipe only apps/main/.next
#
# All additional environment variables are forwarded to deploy-all.sh.
# ============================================================

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

# ── 1. Determine which apps to wipe ───────────────────────────────────────────
# Default: every app that has a .next directory
APPS="${APPS:-}"

if [[ -n "$APPS" ]]; then
  # Caller narrowed the scope, e.g. APPS="main learn-ai"
  IFS=' ' read -ra APP_LIST <<< "$APPS"
else
  # Auto-discover all apps with a .next cache directory
  APP_LIST=()
  for dir in "$SCRIPT_DIR"/apps/*/; do
    app=$(basename "$dir")
    if [[ -d "$dir/.next" ]]; then
      APP_LIST+=("$app")
    fi
  done
fi

# ── 2. Wipe stale build caches ────────────────────────────────────────────────
if [[ ${#APP_LIST[@]} -eq 0 ]]; then
  echo "ℹ️  No .next directories found — nothing to wipe."
else
  echo "🗑️  Wiping stale Next.js build cache..."
  for app in "${APP_LIST[@]}"; do
    cache_dir="$SCRIPT_DIR/apps/$app/.next"
    if [[ -d "$cache_dir" ]]; then
      echo "   rm -rf apps/$app/.next"
      rm -rf "$cache_dir"
    fi
  done
  echo "✅  Build cache cleared."
fi

# ── 3. Delegate to full deploy ────────────────────────────────────────────────
echo ""
echo "🚀  Running deploy-all.sh..."
exec "$SCRIPT_DIR/deploy-all.sh" "$@"
