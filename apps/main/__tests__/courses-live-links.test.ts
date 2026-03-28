/**
 * Courses page — live course link integrity test
 *
 * Validates that:
 *  1. Every live course uses the correct learn-*.iiskills.in URL format.
 *  2. "Learn Math" (not "Maths" or "Mathematics") is present.
 *  3. No two live courses share the same slug or URL.
 *  4. All live course IDs match the slug embedded in the URL.
 *  5. Every URL in healthcheck-routes.json for learn-* hosts is covered.
 *
 * Runner: Node.js 22 built-in test runner
 *   node --require tsx/cjs --test '__tests__/**\/*.test.ts'
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { LIVE_COURSES } from '../app/courses/courses.data.js';

// Load healthcheck routes relative to this file
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const healthcheckPath = path.resolve(__dirname, '../../../scripts/healthcheck-routes.json');
const healthcheckRoutes: { routes: { host: string; path: string; desc: string }[] } = JSON.parse(
  readFileSync(healthcheckPath, 'utf-8'),
);

/** All learn-* hosts from healthcheck-routes.json (root path only) */
const healthcheckLearnHosts = healthcheckRoutes.routes
  .filter((r) => r.host.includes('learn-') && r.path === '/')
  .map((r) => r.host);

// ── Tests ───────────────────────────────────────────────────────────────────

test('Every live course URL uses the correct learn-*.iiskills.in format', () => {
  for (const course of LIVE_COURSES) {
    assert.match(
      course.url,
      /^https:\/\/learn-[a-z]+\.iiskills\.in$/,
      `Course "${course.name}" has invalid URL: ${course.url}`,
    );
  }
});

test('Learn Math course uses exact name "Learn Math" (not "Maths" or "Mathematics")', () => {
  const mathCourse = LIVE_COURSES.find((c) => c.id === 'learn-math');
  assert.ok(mathCourse, 'learn-math course must exist in LIVE_COURSES');
  assert.equal(
    mathCourse.name,
    'Learn Math',
    `Expected "Learn Math" but got "${mathCourse.name}"`,
  );
});

test('All live course names start with "Learn "', () => {
  for (const course of LIVE_COURSES) {
    assert.ok(
      course.name.startsWith('Learn '),
      `Course name "${course.name}" must start with "Learn "`,
    );
  }
});

test('No two live courses share the same id', () => {
  const ids = LIVE_COURSES.map((c) => c.id);
  const uniqueIds = new Set(ids);
  assert.equal(uniqueIds.size, ids.length, 'Duplicate course IDs found in LIVE_COURSES');
});

test('No two live courses share the same URL', () => {
  const urls = LIVE_COURSES.map((c) => c.url);
  const uniqueUrls = new Set(urls);
  assert.equal(uniqueUrls.size, urls.length, 'Duplicate URLs found in LIVE_COURSES');
});

test('Each course id matches the slug in its URL', () => {
  for (const course of LIVE_COURSES) {
    const expectedUrl = `https://${course.id}.iiskills.in`;
    assert.equal(
      course.url,
      expectedUrl,
      `Course "${course.name}" id "${course.id}" does not match URL "${course.url}"`,
    );
  }
});

test('Every learn-* host in healthcheck-routes.json is covered by a live course', () => {
  const liveCourseUrls: Set<string> = new Set(LIVE_COURSES.map((c) => c.url));
  for (const host of healthcheckLearnHosts) {
    assert.ok(
      liveCourseUrls.has(host),
      `healthcheck host "${host}" is not covered by any live course in LIVE_COURSES`,
    );
  }
});

test('No live course URL contains "maths" (should be "math")', () => {
  for (const course of LIVE_COURSES) {
    assert.ok(
      !course.url.includes('maths'),
      `Course URL "${course.url}" must not contain "maths" — use "learn-math.iiskills.in"`,
    );
  }
});
