/**
 * Navbar marquee restoration test
 *
 * Ensures the "TEST SITE" marquee banner is active in Navbar.tsx and that
 * MARQUEE_TEXT is exported from @iiskills/ui.
 * The banner was restored so all sub-domains show a clear dev/test warning.
 *
 * Runner: Node.js 22 built-in test runner
 *   node --require tsx/cjs --test '__tests__/**\/*.test.ts'
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Navbar, MARQUEE_TEXT } from '@iiskills/ui';

test('Navbar component is exported from @iiskills/ui', () => {
  assert.ok(typeof Navbar === 'function', 'Navbar must be a React component function');
});

test('MARQUEE_TEXT is exported from @iiskills/ui (marquee restored)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const ui = require('@iiskills/ui') as Record<string, unknown>;
  assert.ok(
    'MARQUEE_TEXT' in ui,
    'MARQUEE_TEXT must be exported now that the test-site banner has been restored',
  );
});

test('MARQUEE_TEXT contains the expected test-site warning text', () => {
  assert.ok(typeof MARQUEE_TEXT === 'string', 'MARQUEE_TEXT must be a string');
  assert.ok(MARQUEE_TEXT.includes('TEST SITE'), 'MARQUEE_TEXT must include "TEST SITE"');
  assert.ok(MARQUEE_TEXT.includes('DO NOT MAKE ANY PAYMENTS'), 'MARQUEE_TEXT must include payment warning');
});
