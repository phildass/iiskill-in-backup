/**
 * Admin auth security test
 *
 * Guards against two categories of admin password mishandling:
 *
 *  1. ADMIN_PASSWORD must never be a NEXT_PUBLIC_* variable — doing so would
 *     embed the secret into client-side JavaScript bundles and expose it to any
 *     browser that loads the page.
 *
 *  2. The admin login route must read ADMIN_PASSWORD server-side only (from
 *     process.env, not from any client-accessible constant or import).
 *
 *  3. The ecosystem.config.js secret injection must NOT use a NEXT_PUBLIC_ key.
 *
 * Runner: Node.js 22 built-in test runner
 *   node --require tsx/cjs --test '__tests__/**\/*.test.ts'
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT  = path.resolve(__dirname, '../../..');

/** Read a file relative to the repo root */
function readRepo(rel: string): string {
  return readFileSync(path.join(REPO_ROOT, rel), 'utf-8');
}

/** Recursively collect all .ts/.tsx files under a directory */
function collectTs(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== '.next') {
      results.push(...collectTs(full));
    } else if (entry.isFile() && /\.(tsx?|mts)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const ALL_TS_FILES = collectTs(path.join(REPO_ROOT, 'apps', 'main'))
  .filter((f) => !f.includes('__tests__'));

// ── Tests ────────────────────────────────────────────────────────────────────

test('ADMIN_PASSWORD is never declared as a NEXT_PUBLIC_* variable in any source file', () => {
  const violatingFiles: string[] = [];
  for (const file of ALL_TS_FILES) {
    const src = readFileSync(file, 'utf-8');
    if (/NEXT_PUBLIC_ADMIN_PASSWORD/.test(src)) {
      violatingFiles.push(path.relative(REPO_ROOT, file));
    }
  }
  assert.deepEqual(
    violatingFiles,
    [],
    `ADMIN_PASSWORD must NEVER be a NEXT_PUBLIC_* variable. Found in:\n${violatingFiles.join('\n')}`,
  );
});

test('ecosystem.config.js does not reference NEXT_PUBLIC_ADMIN_PASSWORD', () => {
  const src = readRepo('ecosystem.config.js');
  assert.ok(
    !src.includes('NEXT_PUBLIC_ADMIN_PASSWORD'),
    'ecosystem.config.js must not expose ADMIN_PASSWORD as a NEXT_PUBLIC_* var',
  );
});

test('ecosystem.config.js passes ADMIN_PASSWORD via pickSecrets (server-only injection)', () => {
  const src = readRepo('ecosystem.config.js');
  assert.ok(
    src.includes("'ADMIN_PASSWORD'"),
    'ecosystem.config.js must list ADMIN_PASSWORD in pickSecrets() so PM2 injects it at reload',
  );
});

test('deploy-all.sh sources skills.env before pm2 reload', () => {
  const src = readRepo('deploy-all.sh');
  // Must have source of SECRETS_FILE / skills.env
  assert.ok(
    src.includes('source "${SECRETS_FILE}"') || src.includes("source \"${SECRETS_FILE}\""),
    'deploy-all.sh must source $SECRETS_FILE before pm2 reload',
  );
  // Must use set -a to export variables
  assert.ok(
    src.includes('set -a'),
    'deploy-all.sh must use `set -a` to export sourced vars into the environment',
  );
  // The source must appear BEFORE the pm2 reload line
  const sourceIdx = src.indexOf('source "${SECRETS_FILE}"');
  const pm2Idx    = src.indexOf('pm2 reload');
  assert.ok(
    sourceIdx !== -1 && pm2Idx !== -1 && sourceIdx < pm2Idx,
    'skills.env must be sourced BEFORE `pm2 reload` in deploy-all.sh',
  );
});

test('admin login route returns 500 with a diagnostic error when ADMIN_PASSWORD is missing', () => {
  const src = readRepo('apps/main/app/api/admin/login/route.ts');
  // Must have the console.error diagnostic
  assert.ok(
    src.includes('console.error') && src.includes('ADMIN_PASSWORD'),
    'admin login route must log a console.error when ADMIN_PASSWORD is not set',
  );
  // Must still return Server misconfigured
  assert.ok(
    src.includes("'Server misconfigured'") || src.includes('"Server misconfigured"'),
    "admin login route must return { error: 'Server misconfigured' } when ADMIN_PASSWORD is not set",
  );
});

test('skills.env and iiskills.env are listed in .gitignore', () => {
  const gitignore = readRepo('.gitignore');
  assert.ok(gitignore.includes('skills.env'), '.gitignore must exclude skills.env');
  assert.ok(gitignore.includes('iiskills.env'), '.gitignore must exclude iiskills.env');
});

test('admin login route reads ADMIN_PASSWORD from process.env (server-side)', () => {
  const src = readRepo('apps/main/app/api/admin/login/route.ts');
  assert.ok(
    src.includes('process.env.ADMIN_PASSWORD'),
    'admin login route must read ADMIN_PASSWORD from process.env (server-side only)',
  );
});

test("middleware does not import Node's crypto module (Edge Runtime compatibility)", () => {
  const src = readRepo('apps/main/middleware.ts');
  assert.ok(
    !src.includes("from 'crypto'") && !src.includes('from "crypto"'),
    "middleware.ts must not import from Node's 'crypto' module — Edge Runtime only supports Web APIs. " +
    "Use crypto.subtle (SubtleCrypto) instead.",
  );
});

test('middleware uses async deriveSessionToken with SubtleCrypto (Web Crypto API)', () => {
  const src = readRepo('apps/main/middleware.ts');
  assert.ok(
    src.includes('crypto.subtle'),
    'middleware.ts must use crypto.subtle (Web Crypto API) for HMAC derivation, not Node crypto',
  );
});

test('middleware wraps admin token verification in try-catch to prevent 500 crashes', () => {
  const src = readRepo('apps/main/middleware.ts');
  // The try-catch must appear in the admin guard section
  assert.ok(
    src.includes('try {') && src.includes('} catch {'),
    'middleware.ts must wrap token verification in try-catch so errors produce a redirect, not a crash',
  );
});
