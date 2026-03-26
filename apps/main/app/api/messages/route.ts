import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getRequestUser } from '@/app/lib/auth';
import { checkContent } from '@/app/lib/moderation';

const FREE_APPS = new Set(['learn-apt', 'learn-physics', 'learn-math', 'learn-chemistry', 'learn-geography']);
const PAID_APPS = new Set(['learn-ai', 'learn-developer', 'learn-management', 'learn-pr']);

/**
 * GET /api/messages
 * Returns all course message threads for the current user (admins see all).
 *
 * POST /api/messages
 * Creates a new thread (or returns existing) and posts the first message.
 * Body: { courseAppId: string, body: string }
 *
 * Moderation: checkContent() is called before persisting.
 * Strikes: each rejection increments profiles.strikes_count.
 * Ban: strikes_count >= 3 → is_banned = true.
 */

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

export async function GET(): Promise<NextResponse> {
  const user = await getRequestUser();
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const supabaseAdmin = getAdminClient();

  if (user.isAdmin) {
    const { data, error } = await supabaseAdmin
      .from('course_message_threads')
      .select('*, course_messages(id, body, sender_role, created_at)')
      .order('created_at', { ascending: false });
    if (error) return NextResponse.json({ error: 'DB error' }, { status: 500 });
    return NextResponse.json({ threads: data ?? [] });
  }

  const { data, error } = await supabaseAdmin
    .from('course_message_threads')
    .select('*, course_messages(id, body, sender_role, created_at)')
    .eq('user_id', user.userId)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: 'DB error' }, { status: 500 });
  return NextResponse.json({ threads: data ?? [] });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const user = await getRequestUser();
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  if (user.isBanned) {
    return NextResponse.json(
      { error: 'Your account has been restricted due to policy violations.' },
      { status: 403 },
    );
  }

  let body: { courseAppId?: string; body?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { courseAppId, body: messageBody } = body;

  if (!courseAppId || typeof messageBody !== 'string' || messageBody.trim().length === 0) {
    return NextResponse.json({ error: 'courseAppId and body are required' }, { status: 400 });
  }

  if (!FREE_APPS.has(courseAppId) && !PAID_APPS.has(courseAppId)) {
    return NextResponse.json({ error: 'Unknown course app' }, { status: 400 });
  }

  if (PAID_APPS.has(courseAppId) && !user.isAdmin && !user.entitlements.includes(courseAppId)) {
    return NextResponse.json(
      { error: 'You must be enrolled in this paid course to send messages.' },
      { status: 403 },
    );
  }

  // ── Moderation ───────────────────────────────────────────────────────────────
  const { isSafe, reason } = checkContent(messageBody);

  if (!isSafe) {
    if (!user.isAdmin) {
      const supabaseAdmin = getAdminClient();
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('strikes_count')
        .eq('id', user.userId)
        .single();

      const newStrikes = (profile?.strikes_count ?? 0) + 1;
      const isBanned = newStrikes >= 3;

      await supabaseAdmin
        .from('profiles')
        .update({ strikes_count: newStrikes, is_banned: isBanned })
        .eq('id', user.userId);

      return NextResponse.json(
        { error: `Message rejected: ${reason}`, strikes: newStrikes, banned: isBanned },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: `Message rejected: ${reason}` }, { status: 400 });
  }

  // ── Persist ──────────────────────────────────────────────────────────────────
  const supabaseAdmin = getAdminClient();

  // Upsert thread (one per user × course)
  const { data: thread, error: threadErr } = await supabaseAdmin
    .from('course_message_threads')
    .upsert(
      { user_id: user.userId, course_app_id: courseAppId },
      { onConflict: 'user_id,course_app_id', ignoreDuplicates: false },
    )
    .select()
    .single();

  if (threadErr || !thread) {
    return NextResponse.json({ error: 'Failed to create/find thread' }, { status: 500 });
  }

  const { data: message, error: msgErr } = await supabaseAdmin
    .from('course_messages')
    .insert({
      thread_id: thread.id,
      sender_user_id: user.userId,
      sender_role: user.isAdmin ? 'admin' : 'user',
      body: messageBody,
    })
    .select()
    .single();

  if (msgErr) return NextResponse.json({ error: 'Failed to post message' }, { status: 500 });

  return NextResponse.json({ thread, message }, { status: 201 });
}
