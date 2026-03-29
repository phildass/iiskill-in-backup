import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getRequestUser } from '@/app/lib/auth';
import { translateToEnglish } from '@/lib/translate';

/** Monthly ticket limits by user type. */
const MONTHLY_LIMIT_FREE = 1;
const MONTHLY_LIMIT_PAID = 5;

const VALID_CATEGORIES = new Set([
  'Payment Made Authorization Not Made',
  'Payment Wrongly Made, Refund',
  'Paid Course Not Satisfactory',
  'Other',
]);

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

/**
 * GET /api/tickets
 * Returns the current user's tickets with their replies (oldest first).
 *
 * POST /api/tickets
 * Creates a new support ticket.
 * Body: { category, other_text?, course_app_id?, proof_object_path? }
 *
 * Monthly limits (server-enforced, UTC calendar month):
 *  - Free user : 1 ticket / month
 *  - Paid user : 5 tickets / month
 *  - Admin     : unlimited
 */

export async function GET(): Promise<NextResponse> {
  const user = await getRequestUser();
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });

  const supabaseAdmin = getAdminClient();

  const { data, error } = await supabaseAdmin
    .from('tickets')
    .select('*, ticket_replies(id, sender_role, body, reply_en, reply_translated, original_content, translated_content_en, created_at)')
    .eq('user_id', user.userId)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: 'DB error' }, { status: 500 });
  return NextResponse.json({ tickets: data ?? [] });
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

  let body: {
    category?: string;
    other_text?: string;
    course_app_id?: string;
    proof_object_path?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { category, other_text, course_app_id, proof_object_path } = body;

  if (!category || !VALID_CATEGORIES.has(category)) {
    return NextResponse.json(
      { error: `category must be one of: ${[...VALID_CATEGORIES].join(' | ')}` },
      { status: 400 },
    );
  }

  if (category === 'Other') {
    if (!other_text || other_text.trim().length === 0) {
      return NextResponse.json(
        { error: 'other_text is required when category is "Other"' },
        { status: 400 },
      );
    }
    if (other_text.trim().length > 100) {
      return NextResponse.json(
        { error: 'other_text must be 100 characters or fewer' },
        { status: 400 },
      );
    }
  }

  // ── Monthly limit check (skip for admins) ────────────────────────────────────
  if (!user.isAdmin) {
    const supabaseAdmin = getAdminClient();
    const now = new Date();
    const startOfMonthUTC = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    ).toISOString();

    const { count } = await supabaseAdmin
      .from('tickets')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.userId)
      .gte('created_at', startOfMonthUTC);

    const ticketsThisMonth = count ?? 0;
    const limit = user.isPaidUser ? MONTHLY_LIMIT_PAID : MONTHLY_LIMIT_FREE;

    if (ticketsThisMonth >= limit) {
      return NextResponse.json(
        {
          error: `You have reached your monthly ticket limit (${limit} per month for ${user.isPaidUser ? 'paid' : 'free'} users). If you have any issues, go to your dashboard and raise a ticket. We will revert as soon as possible.`,
          limit,
          used: ticketsThisMonth,
        },
        { status: 429 },
      );
    }
  }

  // ── Create ticket ─────────────────────────────────────────────────────────────
  const supabaseAdmin = getAdminClient();

  // Detect language and translate the free-text content to English for admin view
  const contentToTranslate =
    category === 'Other' && other_text
      ? other_text.trim()
      : category;

  const translation = await translateToEnglish(contentToTranslate);

  const { data: ticket, error: insertErr } = await supabaseAdmin
    .from('tickets')
    .insert({
      user_id: user.userId,
      category,
      other_text: category === 'Other' ? other_text!.trim() : null,
      course_app_id: course_app_id ?? null,
      proof_object_path: proof_object_path ?? null,
      status: 'NOT_SEEN_YET',
      // Translation columns (from migration 012 + 013)
      original_content: contentToTranslate,
      translated_content_en: translation.alreadyEnglish ? null : translation.translatedText,
      detected_lang: translation.detectedLang,
    })
    .select()
    .single();

  if (insertErr) return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });

  return NextResponse.json({ ticket }, { status: 201 });
}
