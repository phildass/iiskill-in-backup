import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getRequestUser } from '@/app/lib/auth';

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

interface RouteParams {
  params: Promise<{ userId: string }>;
}

/**
 * PATCH /api/admin/users/[userId]/moderation
 * Admin tool to manage user moderation state.
 *
 * Body: { action: 'unban' | 'reset_strikes' }
 *  - unban         : sets is_banned=false
 *  - reset_strikes : sets strikes_count=0
 *
 * Both actions can be combined: { action: 'unban' } also resets strikes to 0.
 */
export async function PATCH(req: NextRequest, { params }: RouteParams): Promise<NextResponse> {
  const { userId } = await params;
  const caller = await getRequestUser();

  if (!caller?.isAdmin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  let body: { action?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { action } = body;
  if (!action || !['unban', 'reset_strikes'].includes(action)) {
    return NextResponse.json(
      { error: 'action must be "unban" or "reset_strikes"' },
      { status: 400 },
    );
  }

  const supabaseAdmin = getAdminClient();

  const updates: Record<string, unknown> =
    action === 'unban'
      ? { is_banned: false, strikes_count: 0 }
      : { strikes_count: 0 };

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select('id, is_banned, strikes_count')
    .single();

  if (error) return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });

  return NextResponse.json({ profile: data });
}
