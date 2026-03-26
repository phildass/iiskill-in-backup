import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createHmac } from 'crypto';
import { cookies } from 'next/headers';

/** Must match the derivation in /api/admin/login/route.ts */
function deriveSessionToken(password: string): string {
  return createHmac('sha256', password).update('iiskills_admin_session_v1').digest('hex');
}

function generateCertificateNo(): string {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `IISK-${year}-${rand}`;
}

/**
 * POST /api/admin/issue-certificate
 * Issues a certificate for a user. Admin only.
 *
 * Body: { userId, appId, courseName, userName, score? }
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const cookieStore = await cookies();

  // ── Admin auth check ────────────────────────────────────────────────────────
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

  let body: { userId?: string; appId?: string; courseName?: string; userName?: string; score?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { userId, appId, courseName, userName, score } = body;
  if (!userId || !appId || !courseName || !userName) {
    return NextResponse.json({ error: 'Missing required fields: userId, appId, courseName, userName' }, { status: 400 });
  }

  // Generate a unique certificate number (retry on collision)
  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  let certificateNo = generateCertificateNo();
  let attempts = 0;
  while (attempts < 5) {
    const { data: existing } = await adminClient
      .from('certificates')
      .select('id')
      .eq('certificate_no', certificateNo)
      .single();
    if (!existing) break;
    certificateNo = generateCertificateNo();
    attempts++;
  }

  const { data, error } = await adminClient
    .from('certificates')
    .insert({
      certificate_no: certificateNo,
      user_id: userId,
      app_id: appId,
      course_name: courseName,
      user_name: userName,
      score: score ?? null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: 'Failed to issue certificate', details: error.message }, { status: 500 });
  }

  return NextResponse.json({ certificate: data }, { status: 201 });
}
