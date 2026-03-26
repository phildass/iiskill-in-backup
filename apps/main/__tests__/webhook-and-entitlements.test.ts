/**
 * Webhook + entitlement unit tests
 * Uses Node.js 22 built-in test runner: `node --test`
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';

// ─── Inline the helpers we want to test ────────────────────────────────────

/** Verify Razorpay webhook HMAC-SHA256 signature */
function verifyRazorpayWebhookSignature(
  body: string,
  signature: string,
  secret: string,
): boolean {
  const expected = createHmac('sha256', secret).update(body).digest('hex');
  return expected === signature;
}

/** Generate an HMAC signature (simulates Razorpay's signing) */
function signBody(body: string, secret: string): string {
  return createHmac('sha256', secret).update(body).digest('hex');
}

// ─── Tests ──────────────────────────────────────────────────────────────────

test('verifyRazorpayWebhookSignature — valid signature returns true', () => {
  const secret = 'webhook_secret_test_123';
  const body = JSON.stringify({ event: 'payment.captured', payload: {} });
  const sig = signBody(body, secret);

  assert.equal(verifyRazorpayWebhookSignature(body, sig, secret), true);
});

test('verifyRazorpayWebhookSignature — wrong signature returns false', () => {
  const secret = 'webhook_secret_test_123';
  const body = JSON.stringify({ event: 'payment.captured', payload: {} });

  assert.equal(
    verifyRazorpayWebhookSignature(body, 'bad_signature', secret),
    false,
  );
});

test('verifyRazorpayWebhookSignature — wrong secret returns false', () => {
  const secret = 'correct_secret';
  const wrongSecret = 'wrong_secret';
  const body = JSON.stringify({ event: 'payment.captured', payload: {} });
  const sig = signBody(body, wrongSecret);

  assert.equal(verifyRazorpayWebhookSignature(body, sig, secret), false);
});

test('verifyRazorpayWebhookSignature — tampered body returns false', () => {
  const secret = 'webhook_secret_test_123';
  const originalBody = JSON.stringify({ event: 'payment.captured', amount: 100 });
  const tamperedBody = JSON.stringify({ event: 'payment.captured', amount: 1 });
  const sig = signBody(originalBody, secret);

  assert.equal(verifyRazorpayWebhookSignature(tamperedBody, sig, secret), false);
});

// ─── Idempotency simulation ─────────────────────────────────────────────────

test('idempotency — duplicate event_id is rejected', () => {
  const processedEventIds = new Set<string>();

  function processWebhookEvent(eventId: string): 'processed' | 'duplicate' {
    if (processedEventIds.has(eventId)) {
      return 'duplicate';
    }
    processedEventIds.add(eventId);
    return 'processed';
  }

  const eventId = 'evt_test_12345';
  assert.equal(processWebhookEvent(eventId), 'processed');
  assert.equal(processWebhookEvent(eventId), 'duplicate');
  assert.equal(processWebhookEvent(eventId), 'duplicate');
});

test('idempotency — different event_ids are both processed', () => {
  const processedEventIds = new Set<string>();

  function processWebhookEvent(eventId: string): 'processed' | 'duplicate' {
    if (processedEventIds.has(eventId)) return 'duplicate';
    processedEventIds.add(eventId);
    return 'processed';
  }

  assert.equal(processWebhookEvent('evt_001'), 'processed');
  assert.equal(processWebhookEvent('evt_002'), 'processed');
});

// ─── Entitlement logic ──────────────────────────────────────────────────────

test('entitlement check — active lifetime entitlement is valid', () => {
  const now = new Date();
  const entitlement = { app_id: 'learn-ai', ends_at: null };

  const isActive = entitlement.ends_at === null || new Date(entitlement.ends_at) > now;
  assert.equal(isActive, true);
});

test('entitlement check — expired entitlement is invalid', () => {
  const now = new Date();
  const past = new Date(now.getTime() - 1000 * 60 * 60 * 24); // 1 day ago
  const entitlement = { app_id: 'learn-ai', ends_at: past.toISOString() };

  const isActive = entitlement.ends_at === null || new Date(entitlement.ends_at) > now;
  assert.equal(isActive, false);
});

test('entitlement check — future expiry entitlement is valid', () => {
  const now = new Date();
  const future = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30); // 30 days from now
  const entitlement = { app_id: 'learn-ai', ends_at: future.toISOString() };

  const isActive = entitlement.ends_at === null || new Date(entitlement.ends_at) > now;
  assert.equal(isActive, true);
});

test('entitlement check — ADMIN bypasses entitlement check', () => {
  interface User {
    role: 'ADMIN' | 'STUDENT';
    entitledCourses?: string[];
  }

  function canAccess(user: User | null, appId: string): boolean {
    if (!user) return false;
    if (user.role === 'ADMIN') return true;
    return user.entitledCourses?.includes(appId) ?? false;
  }

  const admin: User = { role: 'ADMIN' };
  const student: User = { role: 'STUDENT', entitledCourses: ['learn-math'] };
  const unauthenticated = null;

  assert.equal(canAccess(admin, 'learn-ai'), true);
  assert.equal(canAccess(student, 'learn-ai'), false);
  assert.equal(canAccess(student, 'learn-math'), true);
  assert.equal(canAccess(unauthenticated, 'learn-ai'), false);
});
