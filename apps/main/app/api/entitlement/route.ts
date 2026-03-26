import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

/**
 * GET /api/entitlement?appId=learn-ai
 * Returns whether the current user is entitled to the given app/course.
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const appId = searchParams.get('appId');

  if (!appId) {
    return NextResponse.json({ error: 'appId is required' }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    return NextResponse.json({ entitled: false, reason: 'service_unavailable' });
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll() {},
    },
  });

  const { data: { user: sbUser } } = await supabase.auth.getUser();
  if (!sbUser) {
    return NextResponse.json({ entitled: false, reason: 'unauthenticated' });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const now = new Date().toISOString();
  const { data } = await adminClient
    .from('entitlements')
    .select('id')
    .eq('user_id', sbUser.id)
    .eq('app_id', appId)
    .or(`ends_at.is.null,ends_at.gt.${now}`)
    .limit(1);

  const entitled = Array.isArray(data) && data.length > 0;
  return NextResponse.json({ entitled, appId });
}
