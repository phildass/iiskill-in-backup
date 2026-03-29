import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getRequestUser } from '@/app/lib/auth';

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key);
}

/**
 * POST /api/admin/grace
 * Admin-only: manually grant a 24-hour grace pass to a user for a specific course.
 *
 * Body: { userId: string; courseId: string; durationHours?: number }
 *
 * The endpoint upserts a row in the `entitlements` table with a
 * grace_expires_at timestamp.  If a permanent entitlement already exists it
 * is left untouched.  The grace row is flagged with source = 'support' so
 * the UI can distinguish it from auto-granted payment-delay grace passes.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const caller = await getRequestUser();
  if (!caller?.isAdmin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  let body: { userId?: string; courseId?: string; durationHours?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { userId, courseId, durationHours = 24 } = body;

  if (!userId || !courseId) {
    return NextResponse.json({ error: 'userId and courseId are required' }, { status: 400 });
  }

  const clampedHours = Math.min(Math.max(Number(durationHours) || 24, 1), 168); // 1h – 7d
  const graceExpiresAt = new Date(Date.now() + clampedHours * 60 * 60 * 1000).toISOString();

  const supabase = getAdminClient();

  // Check whether the user already has a permanent entitlement — if so skip
  const { data: existing } = await supabase
    .from('entitlements')
    .select('id, is_grace')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .maybeSingle();

  if (existing && !existing.is_grace) {
    return NextResponse.json({ message: 'User already has permanent access — no grace pass needed.' });
  }

  // Upsert the grace entitlement row
  const { data, error } = await supabase
    .from('entitlements')
    .upsert(
      {
        user_id: userId,
        course_id: courseId,
        is_grace: true,
        grace_source: 'support',
        grace_expires_at: graceExpiresAt,
        granted_by_admin: caller.userId,
      },
      { onConflict: 'user_id,course_id' },
    )
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: `DB error: ${error.message}` }, { status: 500 });
  }

  return NextResponse.json({ entitlement: data, graceExpiresAt }, { status: 201 });
}
