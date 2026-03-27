import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { COURSE_CATALOG } from '@/app/lib/razorpay';

/** All payment traffic is routed through aienter.in. */
const AIENTER_CHECKOUT = 'https://aienter.in/checkout';

/**
 * POST /api/checkout
 *
 * Authenticates the user, validates the courseId, then returns a redirect
 * URL pointing to the centralised aienter.in checkout.
 *
 * Payment capture and entitlement grants are handled exclusively by the
 * Razorpay webhook at https://aienter.in/api/webhooks/razorpay, which writes
 * to the shared Supabase database.
 *
 * Response: { redirectUrl: string }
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

  let body: { appId?: string; courseId?: string; returnUrl?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Accept either appId (legacy) or courseId
  const courseId = body.courseId ?? body.appId ?? '';
  const { returnUrl } = body;

  if (!courseId || !COURSE_CATALOG[courseId]) {
    return NextResponse.json({ error: 'Invalid or unsupported courseId' }, { status: 400 });
  }

  // Build the aienter.in checkout URL
  const params = new URLSearchParams({
    source: 'iiskills',
    courseId,
    userId,
    ...(returnUrl ? { returnUrl } : {}),
  });

  const redirectUrl = `${AIENTER_CHECKOUT}?${params.toString()}`;
  return NextResponse.json({ redirectUrl });
}
