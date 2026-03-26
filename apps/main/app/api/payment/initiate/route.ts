import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'crypto';
import { getRequestUser } from '@/app/lib/auth';

const AIENTER_BASE = 'https://aienter.in/payments/iiskills';
const PAID_APPS = new Set(['learn-ai', 'learn-developer', 'learn-management', 'learn-pr']);

/**
 * POST /api/payment/initiate
 *
 * Generates a server-side HMAC-SHA256 signed payment token and returns the
 * full redirect URL for aienter.in.  This is the ONLY place payment tokens
 * are created — keeping the signing secret off the client.
 *
 * OTP_DISABLED enforcement:
 *   If OTP_DISABLED="true" AND no authenticated session exists, the request
 *   fails with a 400 (OTP fallback is not available).
 *
 * Body: { appId: string, returnTo?: string }
 * Response: { redirectUrl: string, purchaseId: string }
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  // OTP_DISABLED: token must be present; no OTP fallback
  const requestUser = await getRequestUser();
  if (!requestUser) {
    if (process.env.OTP_DISABLED === 'true') {
      return NextResponse.json(
        {
          error:
            'OTP is disabled. Please start payment from iiskills.in so a payment token is included.',
        },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  let body: { appId?: string; returnTo?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { appId, returnTo } = body;

  if (!appId || !PAID_APPS.has(appId)) {
    return NextResponse.json(
      { error: `Invalid appId. Must be one of: ${[...PAID_APPS].join(', ')}` },
      { status: 400 },
    );
  }

  const tokenSecret = process.env.PAYMENT_TOKEN_SECRET;
  if (!tokenSecret) {
    return NextResponse.json({ error: 'Payment service not configured' }, { status: 503 });
  }

  // Build payload
  const purchaseId = `p_${crypto.randomUUID().replace(/-/g, '').substring(0, 12)}`;
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const payloadParams = new URLSearchParams({
    user_id: requestUser.userId,
    course: appId,
    purchaseId,
    timestamp,
    ...(returnTo ? { returnTo } : {}),
  });
  const payloadStr = payloadParams.toString();

  // HMAC-SHA256 sign the payload
  const signature = createHmac('sha256', tokenSecret).update(payloadStr).digest('hex');
  const signedPayload = `${payloadStr}&sig=${signature}`;
  const token = Buffer.from(signedPayload).toString('base64');

  const redirectUrl = `${AIENTER_BASE}?token=${encodeURIComponent(token)}`;

  return NextResponse.json({ redirectUrl, purchaseId });
}
