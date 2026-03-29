import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getRequestUser } from '@/app/lib/auth';

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      '[admin/tickets] NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set. ' +
      'Ensure these are present in your environment before starting the server.',
    );
  }
  return createClient(url, key);
}

const VALID_STATUSES = new Set(['NOT_SEEN_YET', 'UNDER_REVIEW', 'RESOLVED']);

/**
 * GET /api/admin/tickets
 * Returns all tickets (oldest first). Each ticket is enriched with the
 * submitting user's strikes_count and is_banned from profiles so the
 * admin UI can show moderation controls inline.
 *
 * Query params:
 *  ?status=open     → NOT_SEEN_YET + UNDER_REVIEW
 *  ?status=resolved → RESOLVED only
 *
 * Response includes openCount (NOT_SEEN_YET count) for the navbar badge.
 *
 * PATCH /api/admin/tickets
 * Updates a ticket's status.
 * Body: { ticketId, status }
 */

export async function GET(req: NextRequest): Promise<NextResponse> {
  const user = await getRequestUser();
  if (!user?.isAdmin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  let supabaseAdmin;
  try {
    supabaseAdmin = getAdminClient();
  } catch (e: unknown) {
    console.error('[admin/tickets GET]', e instanceof Error ? e.message : e);
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
  }
  const { searchParams } = new URL(req.url);
  const statusFilter = searchParams.get('status');

  // Badge count
  const { count: openCount } = await supabaseAdmin
    .from('tickets')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'NOT_SEEN_YET');

  let query = supabaseAdmin
    .from('tickets')
    .select('*, ticket_replies(id, sender_role, body, reply_en, reply_translated, original_content, translated_content_en, created_at)')
    .order('created_at', { ascending: true });

  if (statusFilter === 'open') {
    query = query.in('status', ['NOT_SEEN_YET', 'UNDER_REVIEW']);
  } else if (statusFilter === 'resolved') {
    query = query.eq('status', 'RESOLVED');
  } else if (statusFilter && VALID_STATUSES.has(statusFilter)) {
    query = query.eq('status', statusFilter);
  }

  const { data: tickets, error } = await query;
  if (error) return NextResponse.json({ error: 'DB error' }, { status: 500 });

  // Enrich tickets with submitting user's moderation state
  const userIds = [...new Set((tickets ?? []).map((t: { user_id: string }) => t.user_id))];
  const profileMap: Record<string, { strikes_count: number; is_banned: boolean }> = {};

  if (userIds.length > 0) {
    const { data: profiles } = await supabaseAdmin
      .from('profiles')
      .select('id, strikes_count, is_banned')
      .in('id', userIds);

    for (const p of profiles ?? []) {
      profileMap[p.id] = { strikes_count: p.strikes_count, is_banned: p.is_banned };
    }
  }

  const enriched = (tickets ?? []).map((t: { user_id: string }) => ({
    ...t,
    user_profile: profileMap[t.user_id] ?? null,
  }));

  return NextResponse.json({ tickets: enriched, openCount: openCount ?? 0 });
}

export async function PATCH(req: NextRequest): Promise<NextResponse> {
  const user = await getRequestUser();
  if (!user?.isAdmin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  let body: { ticketId?: string; status?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { ticketId, status } = body;
  if (!ticketId || !status || !VALID_STATUSES.has(status)) {
    return NextResponse.json(
      { error: `status must be one of: ${[...VALID_STATUSES].join(', ')}` },
      { status: 400 },
    );
  }

  let supabaseAdmin;
  try {
    supabaseAdmin = getAdminClient();
  } catch (e: unknown) {
    console.error('[admin/tickets PATCH]', e instanceof Error ? e.message : e);
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
  }
  const { data, error } = await supabaseAdmin
    .from('tickets')
    .update({ status })
    .eq('id', ticketId)
    .select()
    .single();

  if (error) return NextResponse.json({ error: 'Failed to update ticket' }, { status: 500 });

  return NextResponse.json({ ticket: data });
}
