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
 * Admin-only: manually grant a temporary grace pass to a user for a specific course.
 *
 * Creates a time-limited entitlement (source = 'admin_grant', ends_at = expiry).
 * If the user already has a permanent entitlement (ends_at IS NULL) it is left
 * untouched and the caller is informed.
 *
 * Body: { userId: string; appId: string; durationHours?: number }
 *
 * Uses the `entitlements` table — the canonical source of truth for access.
 * The `ends_at` field is what distinguishes a grace pass from a permanent grant.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const caller = await getRequestUser();
  if (!caller?.isAdmin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  let body: { userId?: string; appId?: string; durationHours?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { userId, appId, durationHours = 24 } = body;

  if (!userId || !appId) {
    return NextResponse.json({ error: 'userId and appId are required' }, { status: 400 });
  }

  const clampedHours = Math.min(Math.max(Number(durationHours) || 24, 1), 168); // 1h – 7d
  const endsAt = new Date(Date.now() + clampedHours * 60 * 60 * 1000).toISOString();

  const supabase = getAdminClient();

  // Check whether the user already has a permanent entitlement (ends_at IS NULL)
  const { data: existing } = await supabase
    .from('entitlements')
    .select('id, ends_at')
    .eq('user_id', userId)
    .eq('app_id', appId)
    .is('ends_at', null)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({
      message: 'User already has permanent access — no grace pass needed.',
      entitlement: existing,
    });
  }

  // Upsert a time-limited grace entitlement. Because the unique index on
  // (user_id, app_id) only covers rows WHERE ends_at IS NULL, a grace row
  // (ends_at IS NOT NULL) can coexist but we do a delete-then-insert to
  // avoid multiple stale grace rows for the same user+app.
  await supabase
    .from('entitlements')
    .delete()
    .eq('user_id', userId)
    .eq('app_id', appId)
    .not('ends_at', 'is', null);

  const { data, error } = await supabase
    .from('entitlements')
    .insert({
      user_id: userId,
      app_id: appId,
      source: 'admin_grant',
      ends_at: endsAt,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: `DB error: ${error.message}` }, { status: 500 });
  }

  return NextResponse.json({ entitlement: data, endsAt }, { status: 201 });
}
