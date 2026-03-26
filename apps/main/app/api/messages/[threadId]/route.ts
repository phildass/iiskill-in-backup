import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getRequestUser } from '@/app/lib/auth';
import { checkContent } from '@/app/lib/moderation';

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

interface RouteParams {
  params: Promise<{ threadId: string }>;
}

/**
 * GET /api/messages/[threadId]
 * Returns all messages in the thread (chronological order).
 * Users can only read their own threads; admins can read any.
 *
 * POST /api/messages/[threadId]
 * Appends a message to an existing thread.
 * Body: { body: string }
 * Applies the same moderation + strike logic as POST /api/messages.
 */

export async function GET(_req: NextRequest, { params }: RouteParams): Promise<NextResponse> {
  const { threadId } = await params;
  const user = await getRequestUser();
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const supabaseAdmin = getAdminClient();

  // Verify the caller owns this thread (admins bypass)
  if (!user.isAdmin) {
    const { data: thread } = await supabaseAdmin
      .from('course_message_threads')
      .select('user_id')
      .eq('id', threadId)
      .single();

    if (!thread || thread.user_id !== user.userId) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }
  }

  const { data, error } = await supabaseAdmin
    .from('course_messages')
    .select('*')
    .eq('thread_id', threadId)
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: 'DB error' }, { status: 500 });
  return NextResponse.json({ messages: data ?? [] });
}

export async function POST(req: NextRequest, { params }: RouteParams): Promise<NextResponse> {
  const { threadId } = await params;
  const user = await getRequestUser();
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  if (user.isBanned) {
    return NextResponse.json(
      { error: 'Your account has been restricted due to policy violations.' },
      { status: 403 },
    );
  }

  let reqBody: { body?: string };
  try {
    reqBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { body } = reqBody;
  if (typeof body !== 'string' || body.trim().length === 0) {
    return NextResponse.json({ error: 'body is required' }, { status: 400 });
  }

  const supabaseAdmin = getAdminClient();

  // Verify thread ownership (admins can reply to any thread)
  const { data: thread } = await supabaseAdmin
    .from('course_message_threads')
    .select('user_id, course_app_id')
    .eq('id', threadId)
    .single();

  if (!thread) return NextResponse.json({ error: 'Thread not found' }, { status: 404 });

  if (!user.isAdmin && thread.user_id !== user.userId) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  // ── Moderation (users only; admins are not moderated) ────────────────────────
  if (!user.isAdmin) {
    const { isSafe, reason } = checkContent(body);

    if (!isSafe) {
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
  }

  // ── Persist ──────────────────────────────────────────────────────────────────
  const { data: message, error: msgErr } = await supabaseAdmin
    .from('course_messages')
    .insert({
      thread_id: threadId,
      sender_user_id: user.userId,
      sender_role: user.isAdmin ? 'admin' : 'user',
      body: body.trim(),
    })
    .select()
    .single();

  if (msgErr) return NextResponse.json({ error: 'Failed to post message' }, { status: 500 });

  return NextResponse.json({ message }, { status: 201 });
}
