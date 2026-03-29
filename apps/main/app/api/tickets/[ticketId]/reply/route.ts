import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getRequestUser } from '@/app/lib/auth';
import { translateToEnglish, translateFromEnglish } from '@/lib/translate';

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

interface RouteParams {
  params: Promise<{ ticketId: string }>;
}

/**
 * POST /api/tickets/[ticketId]/reply
 * Adds a reply to a ticket with automatic bi-directional translation.
 *
 * User replies  → translateToEnglish, store in reply_translated (for admin view).
 * Admin replies → translateFromEnglish(body, ticket.detected_lang),
 *                 store reply_en = original English, reply_translated = localised version
 *                 (for student view).
 *
 * Body: { body: string }
 */
export async function POST(req: NextRequest, { params }: RouteParams): Promise<NextResponse> {
  const { ticketId } = await params;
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

  // Verify the ticket exists and the caller has access; also fetch detected_lang for translation
  const { data: ticket } = await supabaseAdmin
    .from('tickets')
    .select('id, user_id, detected_lang')
    .eq('id', ticketId)
    .single();

  if (!ticket) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });

  if (!user.isAdmin && ticket.user_id !== user.userId) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  const trimmedBody = body.trim();

  // ── Translation logic ────────────────────────────────────────────────────────
  let replyEn: string | null = null;
  let replyTranslated: string | null = null;
  let originalContent: string | null = null;
  let translatedContentEn: string | null = null;

  if (user.isAdmin) {
    // Admin writes in English → translate to user's language
    replyEn = trimmedBody;
    const ticketLang: string = ticket.detected_lang ?? 'en';
    const fromEnResult = await translateFromEnglish(trimmedBody, ticketLang);
    replyTranslated = fromEnResult.alreadySameLanguage ? null : fromEnResult.translatedText;
  } else {
    // User writes in their language → translate to English for admin view
    originalContent = trimmedBody;
    const toEnResult = await translateToEnglish(trimmedBody);
    translatedContentEn = toEnResult.alreadyEnglish ? null : toEnResult.translatedText;
    // Also store in reply_translated so admin can see the English version
    replyTranslated = translatedContentEn;
  }

  const { data: reply, error } = await supabaseAdmin
    .from('ticket_replies')
    .insert({
      ticket_id: ticketId,
      sender_user_id: user.userId,
      sender_role: user.isAdmin ? 'admin' : 'user',
      body: trimmedBody,
      reply_en: replyEn,
      reply_translated: replyTranslated,
      original_content: originalContent,
      translated_content_en: translatedContentEn,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: 'Failed to save reply' }, { status: 500 });

  return NextResponse.json({ reply }, { status: 201 });
}
