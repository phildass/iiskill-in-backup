import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { COURSE_CATALOG } from '@/app/lib/razorpay';

/** All payment traffic is routed through aienter.in. */
const AIENTER_CHECKOUT = 'https://aienter.in/checkout';

/** Expected shape of the POST request body. */
interface CheckoutBody {
  /** Preferred field — the course identifier (e.g. 'learn-ai'). */
  courseId?: string;
  /** Legacy alias for courseId — accepted for backward compatibility. */
  appId?: string;
  /** URL to return to after payment (forwarded to aienter.in). */
  returnUrl?: string;
}

/**
 * POST /api/checkout
 *
 * Authenticates the user, validates the courseId, then immediately returns
 * { url } pointing to the centralised aienter.in checkout so the frontend
 * can perform an instant window.location.href redirect without any DB write.
 *
 * Payment capture and entitlement grants are handled exclusively by the
 * Razorpay webhook at https://aienter.in/api/webhooks/razorpay, which writes
 * to the shared Supabase database.
 *
 * Response: { url: string }
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Authenticate the user via Supabase session cookie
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
      userId = sbUser.id;
    }
  }

  if (!userId) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  let body: CheckoutBody;
  try {
    body = await req.json() as CheckoutBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Accept courseId as primary; fall back to legacy appId field
  const courseId = body.courseId ?? body.appId ?? '';
  const { returnUrl } = body;

  if (!courseId || !COURSE_CATALOG[courseId]) {
    return NextResponse.json({ error: 'Invalid or unsupported courseId' }, { status: 400 });
  }

  // Build the aienter.in checkout URL — no DB write; latency-free
  const params = new URLSearchParams({
    source: 'iiskills',
    courseId,
    userId,
    ...(returnUrl ? { returnUrl } : {}),
  });

  return NextResponse.json({ url: `${AIENTER_CHECKOUT}?${params.toString()}` });
}
