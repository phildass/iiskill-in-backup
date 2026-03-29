// ─────────────────────────────────────────────────────────────────────────────
// PM2 Ecosystem Configuration — iiskills.in monorepo
//
// All 11 Next.js apps started via `next start` (standard .next build output).
// Start / reload:
//   pm2 start ecosystem.config.js
//   pm2 reload ecosystem.config.js --update-env
//   pm2 save && pm2 startup
//
// Logs are written to /var/log/pm2/<name>-{out,err}.log
// Log rotation is handled by pm2-logrotate (install once):
//   pm2 install pm2-logrotate
//   pm2 set pm2-logrotate:max_size 50M
//   pm2 set pm2-logrotate:retain 14
//   pm2 set pm2-logrotate:compress true
//
// ── Agent / automation boundaries ───────────────────────────────────────────
// • DO NOT run `pm2 delete all` — aienter.in (PM2 ID 1) must remain live
//   Use targeted stop/reload per app name as deploy-all.sh does
// ─────────────────────────────────────────────────────────────────────────────

const DEPLOY_PATH = process.env.DEPLOY_PATH || '/srv/iiskills-in';
const LOG_DIR     = '/var/log/pm2';

/**
 * Build a process entry for a Next.js app.
 *
 * @param {object} opts
 * @param {string} opts.name       PM2 process name
 * @param {number} opts.port       Port passed to `next start -p`
 * @param {string} opts.dir        Sub-directory under apps/
 * @param {object} [opts.runtimeEnv]  Additional server-only env vars for this
 *   app.  Vars are only included when their value is a non-empty string — this
 *   prevents PM2 from storing blank placeholders that would shadow a real value
 *   if the shell env is not sourced correctly before `pm2 reload`.
 *
 *   deploy-all.sh sources /srv/skills.env (or $SECRETS_FILE) via
 *   `set -a; source "$SECRETS_FILE"; set +a` BEFORE calling
 *   `pm2 reload ecosystem.config.js --update-env`.  That puts the secrets into
 *   the shell environment so that `process.env.*` references below resolve to
 *   the real values at reload time.
 */
function app({ name, port, dir, runtimeEnv = {} }) {
  return {
    name,
    // Use `next start` as the runtime — no standalone build artefacts required.
    // The path is relative to cwd; deploy-all.sh symlinks apps/{dir}/node_modules
    // → root node_modules so this resolves to the root-installed Next.js binary.
    script: 'node_modules/next/dist/bin/next',
    args: `start -p ${port}`,
    cwd: `${DEPLOY_PATH}/apps/${dir}`,

    env: {
      NODE_ENV: 'production',
      // Bind to loopback only; nginx reverse-proxies from the public interface.
      HOSTNAME: '127.0.0.1',
      // Spread server-only secrets for this app (only when non-empty).
      ...runtimeEnv,
    },

    // Single instance per app on a single VPS.
    // Set instances: 'max' and exec_mode: 'cluster' if you add CPU cores later.
    instances: 1,
    exec_mode: 'fork',

    autorestart: true,
    watch: false,
    max_memory_restart: '512M',

    // Graceful shutdown: give Next.js 10 s to drain in-flight requests
    kill_timeout: 10000,

    // Structured logging
    out_file: `${LOG_DIR}/${name}-out.log`,
    error_file: `${LOG_DIR}/${name}-err.log`,
    merge_logs: true,
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',

    // Exponential backoff on crash (ms)
    min_uptime: '10s',
    max_restarts: 10,
  };
}

/**
 * Collect server-only secrets from the current shell environment.
 *
 * Only non-empty values are included.  This prevents PM2 from storing empty
 * strings that would shadow the real values on the next proper deploy.
 *
 * deploy-all.sh sources /srv/skills.env via `set -a; source "$SECRETS_FILE"; set +a`
 * BEFORE calling `pm2 reload ecosystem.config.js --update-env`.  Those vars
 * therefore appear in `process.env` here when PM2 evaluates this file.
 *
 * Variables listed here are SERVER-ONLY.  Never use NEXT_PUBLIC_* for secrets.
 */
function pickSecrets(...names) {
  const result = {};
  for (const name of names) {
    const val = process.env[name];
    if (val && val.length > 0) {
      result[name] = val;
    }
  }
  return result;
}

/**
 * Server-only secrets for apps/main (the only app that has an admin panel,
 * payment routes, and Supabase service-role access).
 *
 * These are read from the current process.env at `pm2 reload` time — they
 * must already be in the environment, which deploy-all.sh ensures by sourcing
 * skills.env before calling pm2.
 */
const MAIN_SECRETS = pickSecrets(
  'ADMIN_PASSWORD',          // Admin panel login — NEVER NEXT_PUBLIC_*
  'SUPABASE_SERVICE_ROLE_KEY',
  'PAYMENT_TOKEN_SECRET',
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'RAZORPAY_WEBHOOK_SECRET',
  'OTP_DISABLED',
);

module.exports = {
  apps: [
    app({ name: 'main',             port: 3000, dir: 'main',             runtimeEnv: MAIN_SECRETS }),
    app({ name: 'web',              port: 3001, dir: 'web'             }),
    app({ name: 'learn-ai',         port: 3003, dir: 'learn-ai'        }),
    app({ name: 'learn-chemistry',  port: 3005, dir: 'learn-chemistry' }),
    app({ name: 'learn-developer',  port: 3006, dir: 'learn-developer' }),
    app({ name: 'learn-geography',  port: 3007, dir: 'learn-geography' }),
    app({ name: 'learn-management', port: 3008, dir: 'learn-management'}),
    app({ name: 'learn-math',       port: 3009, dir: 'learn-math'      }),
    app({ name: 'learn-physics',    port: 3010, dir: 'learn-physics'   }),
    app({ name: 'learn-pr',         port: 3011, dir: 'learn-pr'        }),
    app({ name: 'learn-apt',        port: 3012, dir: 'learn-apt'       }),
  ],
};

