import { createClient } from '@/utils/supabase/server';

/**
 * getCourseAccess — server-side access check for a specific course.
 *
 * Returns:
 *  - { isPaid: true,  isAdmin: true  } for admin users (unrestricted access)
 *  - { isPaid: true,  isAdmin: false } for users with a 'paid' purchase record
 *  - { isPaid: false, isAdmin: false } for unauthenticated or unpaid users
 *
 * @param courseId  Full course slug as stored in the DB, e.g. "learn-ai"
 */
export async function getCourseAccess(
  courseId: string,
): Promise<{ isPaid: boolean; isAdmin: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { isPaid: false, isAdmin: false };

  // Admin check — stored in Supabase Auth metadata by the admin provisioning flow
  const isAdmin =
    user.app_metadata?.role === 'admin' || user.user_metadata?.is_admin === true;

  if (isAdmin) return { isPaid: true, isAdmin: true };

  // Paid-user check — look for an active 'paid' purchase for this course
  const { data: purchase } = await supabase
    .from('purchases')
    .select('status')
    .eq('user_id', user.id)
    .eq('course_id', courseId)
    .eq('status', 'paid')
    .maybeSingle();

  return { isPaid: !!purchase, isAdmin: false };
}
