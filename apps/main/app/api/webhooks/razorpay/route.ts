import { NextResponse } from 'next/server';

/**
 * POST /api/webhooks/razorpay  (RETIRED)
 *
 * This endpoint is no longer the active Razorpay webhook receiver.
 * All Razorpay webhook events must be directed to:
 *
 *   https://aienter.in/api/webhooks/razorpay
 *
 * That endpoint verifies the HMAC signature, writes payment records, and
 * grants entitlements in the shared Supabase database.
 *
 * If you are seeing traffic here, update your Razorpay Dashboard webhook
 * URL to https://aienter.in/api/webhooks/razorpay and remove any entry
 * pointing to iiskills.in.
 */
export async function POST(): Promise<NextResponse> {
  console.warn(
    '[webhook] iiskills.in Razorpay webhook is retired. ' +
    'Configure Razorpay to send events to https://aienter.in/api/webhooks/razorpay',
  );
  return NextResponse.json(
    {
      error: 'This webhook endpoint has been retired.',
      activeWebhook: 'https://aienter.in/api/webhooks/razorpay',
    },
    { status: 410 },
  );
}
