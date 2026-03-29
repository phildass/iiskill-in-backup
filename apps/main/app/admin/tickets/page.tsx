'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useUser } from '@iiskills/hooks';

interface TicketReply {
  id: string;
  sender_role: string;
  /** Original body (admin: English they typed; user: original language) */
  body: string;
  /** Admin replies: the English text they typed */
  reply_en: string | null;
  /** Admin replies: translated into the ticket's detected_lang; user replies: English translation */
  reply_translated: string | null;
  /** User replies: original content in their language */
  original_content: string | null;
  /** User replies: English translation of original_content */
  translated_content_en: string | null;
  created_at: string;
}

interface Ticket {
  id: string;
  user_id: string;
  category: string;
  other_text: string | null;
  /** Original text submitted (non-English tickets) */
  original_content: string | null;
  /** English translation of the original ticket text */
  translated_content_en: string | null;
  /** BCP-47 language code detected when ticket was created */
  detected_lang: string | null;
  status: 'NOT_SEEN_YET' | 'UNDER_REVIEW' | 'RESOLVED';
  proof_object_path: string | null;
  created_at: string;
  ticket_replies: TicketReply[];
  user_profile: { strikes_count: number; is_banned: boolean } | null;
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
  NOT_SEEN_YET: { label: 'Not Seen Yet', bg: 'bg-red-500', text: 'text-white' },
  UNDER_REVIEW: { label: 'Under Review', bg: 'bg-blue-500', text: 'text-white' },
  RESOLVED: { label: 'Resolved', bg: 'bg-green-500', text: 'text-white' },
};

/** Human-readable language names for common BCP-47 codes shown to admins. */
const LANG_NAMES: Record<string, string> = {
  hi: 'Hindi', es: 'Spanish', fr: 'French', de: 'German', pt: 'Portuguese',
  ar: 'Arabic', zh: 'Chinese', ja: 'Japanese', ko: 'Korean', ru: 'Russian',
  it: 'Italian', nl: 'Dutch', pl: 'Polish', tr: 'Turkish', vi: 'Vietnamese',
  th: 'Thai', id: 'Indonesian', ms: 'Malay', ta: 'Tamil', te: 'Telugu',
  bn: 'Bengali', gu: 'Gujarati', mr: 'Marathi', ur: 'Urdu', pa: 'Punjabi',
};

function langLabel(code: string | null | undefined): string {
  if (!code || code === 'en' || code === 'unknown') return '';
  return LANG_NAMES[code.toLowerCase()] ?? code.toUpperCase();
}

export default function AdminTicketsPage() {
  const { user, loading } = useUser();
  const [openTickets, setOpenTickets] = useState<Ticket[]>([]);
  const [resolvedTickets, setResolvedTickets] = useState<Ticket[]>([]);
  const [openCount, setOpenCount] = useState(0);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [activeSection, setActiveSection] = useState<'open' | 'resolved'>('open');
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replySubmitting, setReplySubmitting] = useState<Record<string, boolean>>({});
  const [statusUpdating, setStatusUpdating] = useState<Record<string, boolean>>({});
  /** Tracks which tickets have "Show Original" toggled on */
  const [showOriginal, setShowOriginal] = useState<Record<string, boolean>>({});

  const isAdmin = user?.role === 'ADMIN';

  const loadTickets = useCallback(async () => {
    setLoadingTickets(true);
    try {
      const [openRes, resolvedRes] = await Promise.all([
        fetch('/api/admin/tickets?status=open', { credentials: 'include' }),
        fetch('/api/admin/tickets?status=resolved', { credentials: 'include' }),
      ]);
      const openData = await openRes.json();
      const resolvedData = await resolvedRes.json();
      setOpenTickets(Array.isArray(openData.tickets) ? openData.tickets : []);
      setResolvedTickets(Array.isArray(resolvedData.tickets) ? resolvedData.tickets : []);
      setOpenCount(openData.openCount ?? 0);
    } catch {
      // non-fatal
    } finally {
      setLoadingTickets(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && isAdmin) loadTickets();
  }, [loading, isAdmin, loadTickets]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p>Loading…</p></div>;
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-3">🔒</p>
          <p className="text-gray-600">Admin access required.</p>
          <Link href="/admin" className="mt-4 inline-block text-blue-600 hover:underline">← Admin</Link>
        </div>
      </div>
    );
  }

  const handleStatusChange = async (ticketId: string, status: string) => {
    setStatusUpdating((s) => ({ ...s, [ticketId]: true }));
    try {
      await fetch('/api/admin/tickets', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, status }),
      });
      await loadTickets();
    } catch {
      // non-fatal
    } finally {
      setStatusUpdating((s) => ({ ...s, [ticketId]: false }));
    }
  };

  const handleReply = async (ticketId: string) => {
    const body = replyText[ticketId]?.trim();
    if (!body) return;
    setReplySubmitting((s) => ({ ...s, [ticketId]: true }));
    try {
      await fetch(`/api/tickets/${ticketId}/reply`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      });
      setReplyText((t) => ({ ...t, [ticketId]: '' }));
      await loadTickets();
    } catch {
      // non-fatal
    } finally {
      setReplySubmitting((s) => ({ ...s, [ticketId]: false }));
    }
  };

  const renderTicket = (ticket: Ticket) => {
    const isOriginalVisible = showOriginal[ticket.id] ?? false;
    // Prefer the English translation for admin view; fall back to category if already English
    const primaryTicketText =
      !isOriginalVisible && ticket.translated_content_en
        ? ticket.translated_content_en
        : (ticket.original_content ?? ticket.other_text ?? ticket.category);

    const ticketLangLabel = langLabel(ticket.detected_lang);
    const hasTranslation = !!ticket.translated_content_en;

    return (
      <div key={ticket.id} className="bg-white rounded-xl shadow p-5 border border-gray-100">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-start gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <p className="font-semibold text-gray-800">{ticket.category}</p>
              {ticketLangLabel && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  🌐 {ticketLangLabel}
                </span>
              )}
            </div>
            {/* Translated / original text with toggle */}
            {ticket.original_content && (
              <div className="mt-1">
                <p className="text-sm text-gray-700">{primaryTicketText}</p>
                {hasTranslation && (
                  <button
                    onClick={() => setShowOriginal((s) => ({ ...s, [ticket.id]: !s[ticket.id] }))}
                    className="text-xs text-indigo-600 hover:underline mt-1 inline-flex items-center gap-1"
                  >
                    {isOriginalVisible ? '🔠 Show English Translation' : '👁 Show Original'}
                  </button>
                )}
              </div>
            )}
            {!ticket.original_content && ticket.other_text && (
              <p className="text-sm text-gray-600 mt-0.5">{ticket.other_text}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              {new Date(ticket.created_at).toLocaleString('en-IN')} · User: {ticket.user_id.substring(0, 8)}…
            </p>
          </div>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_CONFIG[ticket.status]?.bg ?? 'bg-gray-400'} ${STATUS_CONFIG[ticket.status]?.text ?? 'text-white'}`}>
            {STATUS_CONFIG[ticket.status]?.label ?? ticket.status}
          </span>
        </div>

        {/* Proof link */}
        {ticket.proof_object_path && (
          <p className="text-xs text-blue-600 mb-3">📎 Proof: {ticket.proof_object_path}</p>
        )}

        {/* Replies */}
        {ticket.ticket_replies && ticket.ticket_replies.length > 0 && (
          <div className="border-t border-gray-100 pt-3 mb-3 space-y-2">
            {ticket.ticket_replies.map((r) => {
              const isAdminReply = r.sender_role === 'admin';
              // Admin sees user replies in English (translated_content_en or body)
              // Admin sees their own replies as they typed (reply_en / body)
              const displayText = isAdminReply
                ? (r.reply_en ?? r.body)
                : (r.translated_content_en ?? r.body);
              const originalText = isAdminReply
                ? r.reply_translated  // translated version shown to user
                : (r.original_content ?? r.body);
              const hasAltText = isAdminReply ? !!r.reply_translated : !!r.translated_content_en;

              return (
                <div key={r.id} className={`text-sm rounded-lg px-3 py-2 ${isAdminReply ? 'bg-blue-50 text-blue-800' : 'bg-gray-50 text-gray-700'}`}>
                  <div className="flex items-center justify-between mb-0.5">
                    <p className="text-xs font-semibold">{isAdminReply ? 'Admin (you)' : 'User'}</p>
                    {hasAltText && (
                      <span className="text-xs text-gray-400 italic">
                        {isAdminReply
                          ? `→ Sent in ${langLabel(ticket.detected_lang) || 'user lang'}`
                          : '→ Translated for admin'}
                      </span>
                    )}
                  </div>
                  <p>{displayText}</p>
                  {hasAltText && originalText && (
                    <p className="text-xs mt-1 opacity-60 italic">
                      {isAdminReply ? `User sees: "${originalText}"` : `Original: "${originalText}"`}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Status buttons */}
        <div className="flex flex-wrap gap-2 mb-3">
          {(['NOT_SEEN_YET', 'UNDER_REVIEW', 'RESOLVED'] as const).map((s) => (
            <button
              key={s}
              disabled={ticket.status === s || statusUpdating[ticket.id]}
              onClick={() => handleStatusChange(ticket.id, s)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed
                ${s === 'NOT_SEEN_YET' ? 'bg-red-100 text-red-700 hover:bg-red-200' :
                  s === 'UNDER_REVIEW' ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' :
                  'bg-green-100 text-green-700 hover:bg-green-200'}`}
            >
              {statusUpdating[ticket.id] ? '…' : STATUS_CONFIG[s].label}
            </button>
          ))}
        </div>

        {/* Reply box */}
        <div className="space-y-1">
          {langLabel(ticket.detected_lang) && (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
              ✍️ Write your reply in English — it will be automatically translated to <strong>{langLabel(ticket.detected_lang)}</strong> for the user.
            </p>
          )}
          <div className="flex gap-2">
            <input
              value={replyText[ticket.id] ?? ''}
              onChange={(e) => setReplyText((t) => ({ ...t, [ticket.id]: e.target.value }))}
              placeholder="Reply to user (in English)…"
              className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => handleReply(ticket.id)}
              disabled={replySubmitting[ticket.id] || !replyText[ticket.id]?.trim()}
              className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {replySubmitting[ticket.id] ? '…' : 'Reply'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const displayedTickets = activeSection === 'open' ? openTickets : resolvedTickets;

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link href="/admin" className="text-blue-600 hover:underline text-sm">← Admin Dashboard</Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-1">Support Tickets</h1>
          <p className="text-xs text-gray-500 mt-0.5">Non-English tickets are auto-translated. Admin replies are auto-translated back to the user&apos;s language.</p>
        </div>
        {openCount > 0 && (
          <span className="bg-red-500 text-white text-sm font-bold px-3 py-1.5 rounded-full shadow">
            New tickets (Not Seen Yet): {openCount}
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {(['open', 'resolved'] as const).map((section) => (
          <button
            key={section}
            onClick={() => setActiveSection(section)}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${activeSection === section ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            {section === 'open' ? `Open (${openTickets.length})` : `Resolved (${resolvedTickets.length})`}
          </button>
        ))}
      </div>

      {loadingTickets ? (
        <p className="text-gray-400 text-sm">Loading tickets…</p>
      ) : displayedTickets.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-10 text-center text-gray-400">
          <p className="text-4xl mb-3">🎫</p>
          <p>No {activeSection} tickets.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedTickets.map(renderTicket)}
        </div>
      )}
    </main>
  );
}
