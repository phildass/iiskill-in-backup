/**
 * Navbar marquee text regression test
 *
 * Ensures the exact banner text shown to all users never silently changes.
 * If the text needs updating, update MARQUEE_TEXT in packages/ui/src/Navbar.tsx
 * AND update the expected string below.
 *
 * Runner: Node.js 22 built-in test runner
 *   node --require tsx/cjs --test '__tests__/**\/*.test.ts'
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MARQUEE_TEXT } from '@iiskills/ui';

const EXPECTED =
  '🚧 TEST SITE — For development and testing only. Do not make any payments. Data is raw and not guaranteed to be verified. 🚧';

test('MARQUEE_TEXT matches the approved banner copy exactly', () => {
  assert.equal(
    MARQUEE_TEXT,
    EXPECTED,
    `Marquee text has changed. If intentional, update both Navbar.tsx and this test.\n` +
      `  Got:      ${MARQUEE_TEXT}\n` +
      `  Expected: ${EXPECTED}`,
  );
});

test('MARQUEE_TEXT contains the payment warning', () => {
  assert.ok(
    MARQUEE_TEXT.includes('Do not make any payments'),
    'Banner must warn users not to make payments',
  );
});

test('MARQUEE_TEXT contains the data disclaimer', () => {
  assert.ok(
    MARQUEE_TEXT.includes('Data is raw and not guaranteed to be verified'),
    'Banner must include the data disclaimer',
  );
});

test('MARQUEE_TEXT does NOT contain the old copy', () => {
  assert.ok(
    !MARQUEE_TEXT.includes('Do not use real data'),
    'Old banner copy "Do not use real data" must no longer be present',
  );
});
