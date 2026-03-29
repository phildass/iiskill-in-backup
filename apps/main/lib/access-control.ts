import { createClient } from '@/utils/supabase/server';

/** How far back we look for a payment attempt when granting a grace pass (ms). */
const GRACE_LOOKBACK_MS = 60 * 60 * 1000; // 60 minutes

/** How long a grace pass lasts once granted (ms). */
const GRACE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface CourseAccessResult {
  isPaid: boolean;
  isAdmin: boolean;
  /** Set when the user is on a 24-hour temporary grace pass. */
  graceExpiry: Date | null;
  /**
   * How the grace pass was granted.
   * 'payment' = auto-granted on payment delay.
   * 'support'  = manually granted by an admin via a support ticket.
   * null       = not on a grace pass.
   */
  graceSource: 'payment' | 'support' | null;
}

/**
 * getCourseAccess — server-side access check for a specific course.
 *
 * Returns:
 *  - { isPaid: true,  isAdmin: true,  graceExpiry: null } for admins
 *  - { isPaid: true,  isAdmin: false, graceExpiry: null } for paid users
 *  - { isPaid: true,  isAdmin: false, graceExpiry: Date } for grace-pass users
 *  - { isPaid: false, isAdmin: false, graceExpiry: null } for others
 *
 * @param courseId  Full course slug as stored in the DB, e.g. "learn-ai"
 */
export async function getCourseAccess(
  courseId: string,
): Promise<CourseAccessResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { isPaid: false, isAdmin: false, graceExpiry: null, graceSource: null };

  // Admin check — stored in Supabase Auth metadata by the admin provisioning flow
  const isAdmin =
    user.app_metadata?.role === 'admin' || user.user_metadata?.is_admin === true;

  if (isAdmin) return { isPaid: true, isAdmin: true, graceExpiry: null, graceSource: null };

  // Fetch the most recent purchase row for this user+course
  const { data: purchase } = await supabase
    .from('purchases')
    .select('status, is_grace_access, grace_period_expiry, created_at')
    .eq('user_id', user.id)
    .eq('course_id', courseId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  // Fully paid — clear any stale grace flags (best-effort, non-blocking)
  if (purchase?.status === 'paid') {
    if (purchase.is_grace_access) {
      void supabase
        .from('purchases')
        .update({ is_grace_access: false, grace_period_expiry: null })
        .eq('user_id', user.id)
        .eq('course_id', courseId);
    }
    return { isPaid: true, isAdmin: false, graceExpiry: null, graceSource: null };
  }

  // Active grace pass — check it hasn't expired
  if (purchase?.is_grace_access && purchase.grace_period_expiry) {
    const expiry = new Date(purchase.grace_period_expiry);
    if (expiry > new Date()) {
      return { isPaid: true, isAdmin: false, graceExpiry: expiry, graceSource: 'payment' };
    }
    // Grace expired — revoke (best-effort)
    void supabase
      .from('purchases')
      .update({ is_grace_access: false })
      .eq('user_id', user.id)
      .eq('course_id', courseId);
  }

  return { isPaid: false, isAdmin: false, graceExpiry: null, graceSource: null };
}

/**
 * checkGraceAccess — grants a 24-hour grace pass to a user who attempted a
 * payment within the last 60 minutes but whose purchase status is not yet
 * 'paid' (e.g. webhook delay or Razorpay processing lag).
 *
 * Call this from the PAID-app dashboard when getCourseAccess returns
 * isPaid = false. If an eligible pending purchase is found, the function
 * upserts grace columns and returns the expiry timestamp.
 *
 * @param courseId  Full course slug, e.g. "learn-ai"
 * @returns  The grace expiry Date if a grace pass was granted, otherwise null.
 */
export async function checkGraceAccess(courseId: string): Promise<Date | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const since = new Date(Date.now() - GRACE_LOOKBACK_MS).toISOString();

  // Look for a recent non-paid attempt (pending / failed / any non-paid status)
  const { data: recentAttempt } = await supabase
    .from('purchases')
    .select('id, status, created_at')
    .eq('user_id', user.id)
    .eq('course_id', courseId)
    .neq('status', 'paid')
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!recentAttempt) return null;

  const graceExpiry = new Date(Date.now() + GRACE_DURATION_MS);

  const { error } = await supabase
    .from('purchases')
    .update({
      is_grace_access: true,
      grace_period_expiry: graceExpiry.toISOString(),
    })
    .eq('id', recentAttempt.id);

  if (error) {
    console.error('[checkGraceAccess] Failed to set grace access:', error.message);
    return null;
  }

  return graceExpiry;
}
