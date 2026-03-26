import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * GET /api/certificates/verify/[certificateNo]
 * Public endpoint — verifies a certificate by its unique certificate_no.
 * Uses the service role key to bypass RLS.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ certificateNo: string }> }
): Promise<NextResponse> {
  const { certificateNo } = await params;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data, error } = await adminClient
    .from('certificates')
    .select('certificate_no, course_name, user_name, score, issued_at, app_id')
    .eq('certificate_no', certificateNo)
    .single();

  if (error || !data) {
    return NextResponse.json({ valid: false, error: 'Certificate not found' }, { status: 404 });
  }

  return NextResponse.json({ valid: true, certificate: data });
}
