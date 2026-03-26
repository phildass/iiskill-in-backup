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
  params: Promise<{ ticketId: string }>;
}

/**
 * POST /api/tickets/[ticketId]/reply
 * Adds a reply to a ticket.
 *
 * Users can reply to their own tickets.
 * Admins can reply to any ticket; their reply is shown with sender_role='admin'.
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

  // Verify the ticket exists and the caller has access
  const { data: ticket } = await supabaseAdmin
    .from('tickets')
    .select('id, user_id')
    .eq('id', ticketId)
    .single();

  if (!ticket) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });

  if (!user.isAdmin && ticket.user_id !== user.userId) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  const { data: reply, error } = await supabaseAdmin
    .from('ticket_replies')
    .insert({
      ticket_id: ticketId,
      sender_user_id: user.userId,
      sender_role: user.isAdmin ? 'admin' : 'user',
      body: body.trim(),
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: 'Failed to save reply' }, { status: 500 });

  return NextResponse.json({ reply }, { status: 201 });
}
