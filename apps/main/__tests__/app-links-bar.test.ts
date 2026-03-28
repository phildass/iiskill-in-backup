/**
 * App Links Bar — data integrity tests
 *
 * Validates that the APP_LINKS_DATA in AppLinksBar.tsx has correct URLs,
 * unique IDs, and that every sample/curriculum URL follows the expected
 * format. Also tests the admin visibility rules.
 *
 * Runner: Node.js 22 built-in test runner
 *   node --require tsx/cjs --test '__tests__/**\/*.test.ts'
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT  = path.resolve(__dirname, '../../..');

// ── Load APP_LINKS_DATA via the raw source so we don't need React ───────────
// Parse the exported constant directly from the TSX source file.
const appLinksBarSrc = readFileSync(
  path.join(REPO_ROOT, 'apps/main/app/components/AppLinksBar.tsx'),
  'utf-8',
);

// Extract JSON-like data from the const via a simple regex (no eval).
// We verify structural invariants by reading the source text instead.

const APP_IDS_IN_SOURCE = [
  'learn-ai', 'learn-developer', 'learn-management', 'learn-pr',
  'learn-physics', 'learn-math', 'learn-chemistry', 'learn-geography',
  'learn-apt',
];

const PAID_IDS = ['learn-ai', 'learn-developer', 'learn-management', 'learn-pr'];
const FREE_IDS = ['learn-physics', 'learn-math', 'learn-chemistry', 'learn-geography', 'learn-apt'];

// ── Tests ────────────────────────────────────────────────────────────────────

test('AppLinksBar source contains all 9 expected course IDs', () => {
  for (const id of APP_IDS_IN_SOURCE) {
    assert.ok(
      appLinksBarSrc.includes(`'${id}'`),
      `AppLinksBar.tsx must include course id '${id}'`,
    );
  }
});

test('All paid courses are marked free: false in AppLinksBar source', () => {
  for (const id of PAID_IDS) {
    // Look for the pattern: id appears before "free: false" in a block
    const idIdx = appLinksBarSrc.indexOf(`id: '${id}'`);
    assert.ok(idIdx !== -1, `Expected to find id: '${id}' in AppLinksBar`);
    // Next 300 chars after the id should contain "free: false"
    const block = appLinksBarSrc.substring(idIdx, idIdx + 300);
    assert.ok(
      block.includes('free: false'),
      `Paid course '${id}' must have free: false in AppLinksBar`,
    );
  }
});

test('All free courses are marked free: true in AppLinksBar source', () => {
  for (const id of FREE_IDS) {
    const idIdx = appLinksBarSrc.indexOf(`id: '${id}'`);
    assert.ok(idIdx !== -1, `Expected to find id: '${id}' in AppLinksBar`);
    const block = appLinksBarSrc.substring(idIdx, idIdx + 300);
    assert.ok(
      block.includes('free: true'),
      `Free course '${id}' must have free: true in AppLinksBar`,
    );
  }
});

test('Every paid course has a /curriculum URL in AppLinksBar source', () => {
  for (const id of PAID_IDS) {
    // learn-ai is special — its home page IS the curriculum (no /curriculum route)
    const expectedSubstring = id === 'learn-ai'
      ? `${id}.iiskills.in'`          // home URL must be present
      : `${id}.iiskills.in/curriculum`;
    assert.ok(
      appLinksBarSrc.includes(expectedSubstring),
      `Paid course '${id}' must have a curriculum URL containing '${expectedSubstring}'`,
    );
  }
});

test('Every course has a /sample URL in AppLinksBar source', () => {
  for (const id of APP_IDS_IN_SOURCE) {
    // learn-apt has no lesson data — it links to app home, no /sample path required
    if (id === 'learn-apt') continue;
    assert.ok(
      appLinksBarSrc.includes(`${id}.iiskills.in/sample`),
      `Course '${id}' must have a /sample URL (https://${id}.iiskills.in/sample) in AppLinksBar`,
    );
  }
});

test('Learn Math URL uses "learn-math" not "learn-maths"', () => {
  assert.ok(
    !appLinksBarSrc.includes('learn-maths'),
    'AppLinksBar must not contain "learn-maths" — use "learn-math"',
  );
});

test('No NEXT_PUBLIC_ADMIN_PASSWORD appears in AppLinksBar source', () => {
  assert.ok(
    !appLinksBarSrc.includes('NEXT_PUBLIC_ADMIN_PASSWORD'),
    'AppLinksBar must not reference NEXT_PUBLIC_ADMIN_PASSWORD',
  );
});

// ── Navbar admin visibility ──────────────────────────────────────────────────

test('Navbar source only shows Admin link when isAdmin is true', () => {
  const navbarSrc = readFileSync(
    path.join(REPO_ROOT, 'packages/ui/src/Navbar.tsx'),
    'utf-8',
  );
  // The Admin link must be inside an isAdmin guard
  const adminLinkIdx = navbarSrc.indexOf("label: 'Admin'");
  assert.ok(adminLinkIdx !== -1, "Navbar must have an Admin link entry");
  // The guarding pattern must be present
  assert.ok(
    navbarSrc.includes('isAdmin ? [{ label: \'Admin\''),
    'Admin link must be guarded by isAdmin conditional',
  );
});

test('Navbar source does NOT include hardcoded admin=true', () => {
  const navbarSrc = readFileSync(
    path.join(REPO_ROOT, 'packages/ui/src/Navbar.tsx'),
    'utf-8',
  );
  assert.ok(
    !navbarSrc.includes('isAdmin = true'),
    'isAdmin must never be hardcoded to true in Navbar',
  );
  assert.ok(
    !navbarSrc.includes("role === 'ADMIN'") || navbarSrc.includes("user?.role === 'ADMIN'"),
    'Admin role check must use user?.role (not bare constant)',
  );
});

test('Navbar does NOT include My Dashboard in nav links', () => {
  const navbarSrc = readFileSync(
    path.join(REPO_ROOT, 'packages/ui/src/Navbar.tsx'),
    'utf-8',
  );
  // "My Dashboard" must not appear as a NavLink label in the links array
  // It should only be in UserRow now
  const linksArrayIdx = navbarSrc.indexOf('const links: NavLink[]');
  assert.ok(linksArrayIdx !== -1, 'links array must exist in Navbar');
  const linksBlock = navbarSrc.substring(linksArrayIdx, linksArrayIdx + 800);
  assert.ok(
    !linksBlock.includes("label: 'My Dashboard'"),
    '"My Dashboard" must not appear as a nav link in Navbar (it lives in UserRow)',
  );
});

// ── UserRow ──────────────────────────────────────────────────────────────────

test('UserRow source shows My Dashboard link', () => {
  const userRowSrc = readFileSync(
    path.join(REPO_ROOT, 'packages/ui/src/UserRow.tsx'),
    'utf-8',
  );
  assert.ok(
    userRowSrc.includes('My Dashboard'),
    'UserRow must show "My Dashboard" link',
  );
});

test('UserRow source shows Admin Panel link only for admin', () => {
  const userRowSrc = readFileSync(
    path.join(REPO_ROOT, 'packages/ui/src/UserRow.tsx'),
    'utf-8',
  );
  assert.ok(
    userRowSrc.includes('isAdmin'),
    'UserRow must guard Admin Panel link with isAdmin',
  );
  assert.ok(
    userRowSrc.includes('Admin Panel'),
    'UserRow must include "Admin Panel" link for admin users',
  );
});

// ── /sample pages exist ──────────────────────────────────────────────────────

test('Sample lesson pages exist for all 8 apps with lesson content', () => {
  const appsWithContent = [
    'learn-ai', 'learn-chemistry', 'learn-developer', 'learn-geography',
    'learn-management', 'learn-math', 'learn-physics', 'learn-pr',
  ];
  for (const appId of appsWithContent) {
    const samplePagePath = path.join(REPO_ROOT, `apps/${appId}/src/app/sample/page.tsx`);
    let exists = false;
    try {
      readFileSync(samplePagePath);
      exists = true;
    } catch {
      exists = false;
    }
    assert.ok(exists, `Sample page must exist at apps/${appId}/src/app/sample/page.tsx`);
  }
});

test('Sample lesson pages do NOT import or use AccessGuard', () => {
  const appsWithContent = [
    'learn-ai', 'learn-chemistry', 'learn-developer', 'learn-geography',
    'learn-management', 'learn-math', 'learn-physics', 'learn-pr',
  ];
  for (const appId of appsWithContent) {
    const samplePagePath = path.join(REPO_ROOT, `apps/${appId}/src/app/sample/page.tsx`);
    let src = '';
    try {
      src = readFileSync(samplePagePath, 'utf-8');
    } catch {
      continue; // already caught by previous test
    }
    // Check for actual import or JSX usage (not comments)
    const hasImport   = /^import[^;]+AccessGuard/m.test(src);
    const hasJsxUsage = /<AccessGuard[\s/>]/m.test(src);
    assert.ok(
      !hasImport && !hasJsxUsage,
      `Sample page for ${appId} must NOT import or render <AccessGuard> (it should be freely accessible)`,
    );
  }
});

// ── deploy-all.sh smoke check coverage ──────────────────────────────────────

test('deploy-all.sh includes /sample in healthcheck smoke checks', () => {
  const deployScript = readFileSync(
    path.join(REPO_ROOT, 'deploy-all.sh'),
    'utf-8',
  );
  assert.ok(
    deployScript.includes('/sample'),
    'deploy-all.sh must include /sample smoke check for each course app',
  );
});
