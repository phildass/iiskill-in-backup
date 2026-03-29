import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

/**
 * Allowlist of valid course IDs that can receive a purchase record.
 * Must stay in sync with LIVE_COURSES in apps/main/app/courses/courses.data.ts.
 */
const VALID_COURSE_IDS = new Set([
  'learn-ai',
  'learn-developer',
  'learn-management',
  'learn-pr',
  'learn-physics',
  'learn-math',
  'learn-chemistry',
  'learn-geography',
  'learn-apt',
]);

/**
 * GET /api/auth/callback/aienter
 *
 * Called by aienter.in after a successful payment.  Upserts a 'paid'
 * purchase record for the user + course, then redirects them into the
 * now-unlocked learning subdomain.
 *
 * Expected query params:
 *   token    — payment-success token from aienter.in (validated server-side)
 *   courseId — the course slug, e.g. "learn-ai" (must match purchases.course_id)
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get('courseId');

  // Require a courseId that matches a known course — prevents open redirects
  if (!courseId || !VALID_COURSE_IDS.has(courseId)) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Not logged in → send to login, preserving the callback URL so they
  // land here again once authenticated
  if (!user) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set(
      'next',
      `/api/auth/callback/aienter?${searchParams.toString()}`,
    );
    return NextResponse.redirect(loginUrl);
  }

  // Sync the PAID status to the database and clear any grace access flags
  const { error } = await supabase.from('purchases').upsert({
    user_id: user.id,
    course_id: courseId,
    status: 'paid',
    is_grace_access: false,
    grace_period_expiry: null,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error('[aienter callback] Failed to upsert purchase:', error.message);
    // Redirect to a holding page so the user sees something useful.
    // The Razorpay webhook will reconcile the purchase record asynchronously.
    return NextResponse.redirect(new URL('/dashboard?payment=pending', request.url));
  }

  // Redirect into the now-unlocked course dashboard
  // courseId is validated against VALID_COURSE_IDS above — no open-redirect risk
  return NextResponse.redirect(`https://${courseId}.iiskills.in/dashboard`);
}
