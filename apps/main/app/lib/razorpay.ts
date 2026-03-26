import { createHmac } from 'crypto';

/**
 * Verify Razorpay webhook HMAC-SHA256 signature.
 * Razorpay sends: x-razorpay-signature = HMAC-SHA256(rawBody, webhookSecret)
 */
export function verifyRazorpayWebhookSignature(
  body: string,
  signature: string,
  secret: string,
): boolean {
  const expected = createHmac('sha256', secret).update(body).digest('hex');
  return expected === signature;
}

/** Valid app IDs and their display names + prices (in paise, INR × 100) */
export const COURSE_CATALOG: Record<string, { name: string; amount: number; currency: string }> = {
  'learn-ai':         { name: 'Artificial Intelligence', amount: 99900, currency: 'INR' },
  'learn-pr':         { name: 'Public Relations',        amount: 99900, currency: 'INR' },
  'learn-management': { name: 'Management',              amount: 99900, currency: 'INR' },
  'learn-developer':  { name: 'Full-Stack Developer',    amount: 99900, currency: 'INR' },
};
