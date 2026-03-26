# Payments — Razorpay Integration

## Overview

All payments flow through `apps/main`.  Sub-apps never implement payment logic.

---

## Flow

```
1. User clicks "Buy Course" in a sub-app  
   → redirects to https://iiskills.in/checkout?appId=learn-ai&courseId=ai-300&returnUrl=...

2. /checkout page calls POST /api/checkout  
   → validates appId/courseId  
   → creates Razorpay order (server-only)  
   → returns { orderId, amount, currency, keyId }

3. Browser opens Razorpay checkout modal (client-side)  
   → user pays  
   → Razorpay calls the webhook

4. POST /api/webhooks/razorpay  
   → verifies HMAC signature  
   → idempotency check (unique event_id)  
   → writes payment_events + payments rows  
   → grants entitlement for the course  
   → returns 200

5. User is redirected to returnUrl (or /dashboard)  
   → next /api/me call includes the new course in entitledCourses
```

---

## Environment Variables

Add these to `.env.local` (development) or production secrets:

```env
# Razorpay API credentials (server-only — never expose to client)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your-razorpay-key-secret

# Webhook secret — set in Razorpay Dashboard → Webhooks → Secret
RAZORPAY_WEBHOOK_SECRET=your-webhook-secret
```

The `RAZORPAY_KEY_ID` is returned to the client (needed to initialise the Razorpay checkout modal).

---

## Sandbox Testing

1. Use [Razorpay test credentials](https://razorpay.com/docs/payments/testing/).
2. Set `RAZORPAY_KEY_ID=rzp_test_...` and `RAZORPAY_KEY_SECRET=...`.
3. Use test card `4111 1111 1111 1111`, any future expiry, any CVV.
4. After payment, Razorpay sends a test webhook to your configured URL.

### Local webhook testing with ngrok

```bash
# 1. Start apps/main dev server
cd apps/main && yarn dev

# 2. Expose port 3000 via ngrok
ngrok http 3000

# 3. Set the ngrok URL as the webhook URL in Razorpay Dashboard:
#    https://<your-ngrok-id>.ngrok.io/api/webhooks/razorpay

# 4. Update RAZORPAY_WEBHOOK_SECRET to match the secret in the dashboard
```

---

## Webhook Endpoint

`POST /api/webhooks/razorpay`

- Reads raw body (required for HMAC verification).
- Verifies `x-razorpay-signature` header.
- Checks `payment_events.event_id` uniqueness (idempotency).
- On `payment.captured` event: inserts payment + grants entitlement.
- Always returns `200` to Razorpay (even on duplicate events) to prevent retries.

---

## Idempotency

Razorpay may deliver the same webhook event multiple times.  
The `payment_events` table has a `UNIQUE` constraint on `event_id`.  
Duplicate events are silently discarded with a `200` response.

---

## Security

- `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` are server-only.
- The checkout page only receives `RAZORPAY_KEY_ID` (public key).
- Entitlements are granted only after webhook verification — never on the client redirect alone.
