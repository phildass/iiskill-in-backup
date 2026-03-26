import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createHmac } from 'crypto';
import { cookies } from 'next/headers';

/** Must match the derivation in /api/admin/login/route.ts */
function deriveSessionToken(password: string): string {
  return createHmac('sha256', password).update('iiskills_admin_session_v1').digest('hex');
}

/**
 * POST /api/admin/entitlements
 * Admin-only: grant an entitlement to a user.
 *
 * Body: { userId, appId, courseId? }
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const cookieStore = await cookies();

  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminAuthed = (() => {
    if (!adminPassword) return false;
    const sessionCookie = cookieStore.get('admin_session');
    if (!sessionCookie?.value) return false;
    const expected = deriveSessionToken(adminPassword);
    return sessionCookie.value === expected;
  })();

  if (!adminAuthed) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
  }

  let body: { userId?: string; appId?: string; courseId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { userId, appId, courseId } = body;
  if (!userId || !appId) {
    return NextResponse.json({ error: 'Missing required fields: userId, appId' }, { status: 400 });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data, error } = await adminClient
    .from('entitlements')
    .upsert(
      {
        user_id: userId,
        app_id: appId,
        course_id: courseId ?? null,
        source: 'admin_grant',
      },
      { onConflict: 'user_id,app_id' }
    )
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: 'Failed to grant entitlement', details: error.message }, { status: 500 });
  }

  return NextResponse.json({ entitlement: data }, { status: 201 });
}
