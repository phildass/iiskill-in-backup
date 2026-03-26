import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

interface Certificate {
  id: string;
  certificate_no: string;
  user_id: string;
  app_id: string;
  course_name: string;
  user_name: string;
  score: number | null;
  issued_at: string;
  metadata: Record<string, unknown>;
}

/**
 * GET /api/certificates
 * Returns all certificates for the currently authenticated user.
 */
export async function GET(): Promise<NextResponse> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    return NextResponse.json({ certificates: [] });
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
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data, error } = await adminClient
    .from('certificates')
    .select('*')
    .eq('user_id', sbUser.id)
    .order('issued_at', { ascending: false });

  if (error) {
    return NextResponse.json({ certificates: [] });
  }

  return NextResponse.json({ certificates: (data ?? []) as Certificate[] });
}
