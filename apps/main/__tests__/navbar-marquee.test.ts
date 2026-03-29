/**
 * Navbar marquee removal regression test
 *
 * Ensures the "TEST SITE" marquee banner is gone from Navbar.tsx.
 * The banner was removed as part of the production hardening commit —
 * iiskills.in is now live and the test-site warning is no longer appropriate.
 *
 * Runner: Node.js 22 built-in test runner
 *   node --require tsx/cjs --test '__tests__/**\/*.test.ts'
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Navbar } from '@iiskills/ui';

test('Navbar component is exported from @iiskills/ui', () => {
  assert.ok(typeof Navbar === 'function', 'Navbar must be a React component function');
});

test('MARQUEE_TEXT is no longer exported (marquee removed)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const ui = require('@iiskills/ui') as Record<string, unknown>;
  assert.ok(
    !('MARQUEE_TEXT' in ui),
    'MARQUEE_TEXT should not be exported now that the test-site banner has been removed',
  );
});
