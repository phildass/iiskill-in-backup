import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyRazorpayWebhookSignature } from '@/app/lib/razorpay';

interface RazorpayPaymentEntity {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  email: string;
  notes?: {
    app_id?: string;
    user_id?: string;
    user_email?: string;
    return_url?: string;
  };
  captured_at?: number;
}

interface RazorpayWebhookPayload {
  event: string;
  payload: {
    payment?: {
      entity: RazorpayPaymentEntity;
    };
  };
}

interface PaymentRecord {
  id: string;
}

/**
 * POST /api/webhooks/razorpay
 *
 * Receives Razorpay webhook events.
 * - Verifies HMAC signature
 * - Idempotent: deduplicates by event_id (x-razorpay-event-id header or generated)
 * - On payment.captured: writes payment record + grants entitlement
 * - Always returns 200 to Razorpay to prevent retries on duplicate delivery
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!webhookSecret) {
    console.error('[webhook] RAZORPAY_WEBHOOK_SECRET not configured');
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 });
  }

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('[webhook] Supabase not configured');
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature') ?? '';

  // ── Signature verification ──────────────────────────────────────────────────
  if (!verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret)) {
    console.warn('[webhook] Invalid signature');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  let webhookPayload: RazorpayWebhookPayload;
  try {
    webhookPayload = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const eventId = req.headers.get('x-razorpay-event-id') ?? `${webhookPayload.event}_${Date.now()}`;
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  // ── Idempotency check ───────────────────────────────────────────────────────
  const { error: dupErr } = await adminClient.from('payment_events').insert({
    provider: 'razorpay',
    event_id: eventId,
    payload: webhookPayload,
  });

  if (dupErr) {
    if (dupErr.code === '23505') {
      // Unique constraint violation — duplicate event, already processed
      console.info(`[webhook] Duplicate event ${eventId}, skipping`);
      return NextResponse.json({ ok: true, duplicate: true });
    }
    console.error('[webhook] Failed to insert payment_event:', dupErr);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }

  // ── Handle payment.captured ─────────────────────────────────────────────────
  if (webhookPayload.event === 'payment.captured') {
    const payment = webhookPayload.payload.payment?.entity;
    if (!payment) {
      return NextResponse.json({ ok: true });
    }

    const notes = payment.notes ?? {};
    const appId = notes.app_id ?? '';
    const userId = notes.user_id ?? '';

    // Upsert the payment record
    const { data: paymentRecord, error: payErr } = await adminClient
      .from('payments')
      .upsert(
        {
          provider: 'razorpay',
          provider_payment_id: payment.id,
          provider_order_id: payment.order_id,
          user_id: userId || null,
          email: payment.email ?? notes.user_email ?? '',
          amount: payment.amount,
          currency: payment.currency,
          status: 'captured',
          app_id: appId,
          captured_at: payment.captured_at
            ? new Date(payment.captured_at * 1000).toISOString()
            : new Date().toISOString(),
        },
        { onConflict: 'provider_payment_id' }
      )
      .select()
      .single();

    if (payErr) {
      console.error('[webhook] Failed to upsert payment:', payErr);
      return NextResponse.json({ error: 'Payment record error' }, { status: 500 });
    }

    // Grant entitlement if we have a user_id and app_id
    if (userId && appId) {
      const { error: entErr } = await adminClient.from('entitlements').upsert(
        {
          user_id: userId,
          app_id: appId,
          source: 'payment',
          payment_id: (paymentRecord as PaymentRecord).id,
        },
        { onConflict: 'user_id,app_id' }
      );

      if (entErr) {
        console.error('[webhook] Failed to grant entitlement:', entErr);
        // Don't return 500 — the payment record was saved; entitlement can be granted manually
      } else {
        console.info(`[webhook] Entitlement granted: user=${userId} app=${appId}`);
      }
    }
  }

  return NextResponse.json({ ok: true });
}
