import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { randomBytes } from 'crypto';
import { COURSE_CATALOG } from '@/app/lib/razorpay';

/**
 * POST /api/checkout
 * Creates a Razorpay order for the given appId/courseId.
 * Returns { orderId, amount, currency, keyId, courseName } to the client.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
  const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!razorpayKeyId || !razorpayKeySecret) {
    return NextResponse.json({ error: 'Payment service not configured' }, { status: 503 });
  }

  // Authenticate the user
  let userEmail = '';
  let userId = '';

  if (supabaseUrl && supabaseAnonKey) {
    const cookieStore = await cookies();
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll() {},
      },
    });
    const { data: { user: sbUser } } = await supabase.auth.getUser();
    if (sbUser) {
      userEmail = sbUser.email ?? '';
      userId = sbUser.id;
    }
  }

  if (!userId) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  let body: { appId?: string; courseId?: string; returnUrl?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { appId, returnUrl } = body;

  if (!appId || !COURSE_CATALOG[appId]) {
    return NextResponse.json({ error: 'Invalid or unsupported appId' }, { status: 400 });
  }

  const course = COURSE_CATALOG[appId];

  // Create Razorpay order via REST API
  const receiptId = randomBytes(8).toString('hex');
  const orderPayload = {
    amount: course.amount,
    currency: course.currency,
    receipt: receiptId,
    notes: {
      app_id: appId,
      user_id: userId,
      user_email: userEmail,
      return_url: returnUrl ?? '',
    },
  };

  const authHeader = `Basic ${Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64')}`;

  const razorpayRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authHeader,
    },
    body: JSON.stringify(orderPayload),
  });

  if (!razorpayRes.ok) {
    const errText = await razorpayRes.text();
    console.error('Razorpay order creation failed:', errText);
    return NextResponse.json({ error: 'Failed to create payment order' }, { status: 502 });
  }

  const order = await razorpayRes.json() as { id: string; amount: number; currency: string };

  // Optionally persist the pending order reference
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && serviceRoleKey) {
    try {
      const adminClient = createClient(supabaseUrl, serviceRoleKey);
      await adminClient.from('payments').insert({
        provider: 'razorpay',
        provider_payment_id: `pending_${receiptId}`,
        provider_order_id: order.id,
        user_id: userId,
        email: userEmail,
        amount: course.amount,
        currency: course.currency,
        status: 'created',
        app_id: appId,
      });
    } catch {
      // Non-fatal — the webhook will create the final payment record
    }
  }

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: razorpayKeyId,
    courseName: course.name,
    userEmail,
  });
}
