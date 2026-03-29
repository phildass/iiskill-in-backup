'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useUser } from '@iiskills/hooks';

const SUPPORT_TEXT =
  'If you have any issues, go to your dashboard and raise a ticket. We will revert as soon as possible.';

const CATEGORIES = [
  'Payment Made Authorization Not Made',
  'Payment Wrongly Made, Refund',
  'Paid Course Not Satisfactory',
  'Other',
] as const;

type Category = (typeof CATEGORIES)[number];

interface Ticket {
  id: string;
  category: string;
  other_text: string | null;
  status: 'NOT_SEEN_YET' | 'UNDER_REVIEW' | 'RESOLVED';
  created_at: string;
  ticket_replies: Array<{
    id: string;
    sender_role: string;
    body: string;
    /** For admin replies: translated text in the user's language */
    reply_translated: string | null;
    created_at: string;
  }>;
}

const STATUS_STYLES: Record<string, string> = {
  NOT_SEEN_YET: 'bg-red-100 text-red-700',
  UNDER_REVIEW: 'bg-blue-100 text-blue-700',
  RESOLVED: 'bg-green-100 text-green-700',
};

export default function TicketsPage() {
  const { user, loading } = useUser();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [form, setForm] = useState<{ category: Category | ''; other_text: string; proof_object_path: string }>({
    category: '',
    other_text: '',
    proof_object_path: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replySubmitting, setReplySubmitting] = useState<Record<string, boolean>>({});

  const loadTickets = useCallback(async () => {
    setLoadingTickets(true);
    try {
      const res = await fetch('/api/tickets', { credentials: 'include' });
      const data = await res.json();
      setTickets(Array.isArray(data.tickets) ? data.tickets : []);
    } catch {
      // non-fatal
    } finally {
      setLoadingTickets(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadTickets();
  }, [user, loadTickets]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-500">Loading…</p></div>;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-3">🔐</div>
          <p className="text-gray-600 mb-4">Please sign in to view tickets.</p>
          <a href="https://iiskills.in/login" className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition">Sign In</a>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMsg('');
    setSubmitError('');
    if (!form.category) return;
    setSubmitting(true);

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: form.category,
          ...(form.category === 'Other' ? { other_text: form.other_text } : {}),
          ...(form.proof_object_path ? { proof_object_path: form.proof_object_path } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error ?? 'Failed to submit ticket.');
      } else {
        setSubmitMsg('Ticket submitted! We will revert as soon as possible.');
        setForm({ category: '', other_text: '', proof_object_path: '' });
        await loadTickets();
      }
    } catch {
      setSubmitError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (ticketId: string) => {
    const body = replyText[ticketId]?.trim();
    if (!body) return;
    setReplySubmitting((s) => ({ ...s, [ticketId]: true }));
    try {
      const res = await fetch(`/api/tickets/${ticketId}/reply`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      });
      if (res.ok) {
        setReplyText((t) => ({ ...t, [ticketId]: '' }));
        await loadTickets();
      }
    } catch {
      // non-fatal
    } finally {
      setReplySubmitting((s) => ({ ...s, [ticketId]: false }));
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard" className="text-blue-600 hover:underline text-sm">← Dashboard</Link>
        <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
      </div>

      {/* Create ticket */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="font-bold text-lg text-gray-800 mb-4">Submit a New Ticket</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as Category | '' }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select a category…</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {form.category === 'Other' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Details <span className="text-gray-400 font-normal">(max 100 characters)</span>
              </label>
              <textarea
                value={form.other_text}
                onChange={(e) => setForm((f) => ({ ...f, other_text: e.target.value.slice(0, 100) }))}
                maxLength={100}
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                required
              />
              <p className="text-xs text-gray-400 text-right mt-0.5">{form.other_text.length}/100</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Proof of payment <span className="text-gray-400 font-normal">(optional — paste Supabase Storage path after upload)</span></label>
            <input
              type="text"
              value={form.proof_object_path}
              onChange={(e) => setForm((f) => ({ ...f, proof_object_path: e.target.value }))}
              placeholder="e.g. user_id/ticket_id/receipt.pdf"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {submitError && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{submitError}</p>}
          {submitMsg && <p className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg p-3">{submitMsg}</p>}

          <button type="submit" disabled={submitting} className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 transition">
            {submitting ? 'Submitting…' : 'Submit Ticket'}
          </button>
        </form>
      </div>

      <p className="text-sm text-gray-500 mb-4">{SUPPORT_TEXT}</p>

      {/* Ticket list */}
      <h2 className="font-bold text-lg text-gray-800 mb-4">My Tickets</h2>
      {loadingTickets ? (
        <p className="text-gray-400 text-sm">Loading…</p>
      ) : tickets.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
          <p className="text-4xl mb-2">🎫</p>
          <p>No tickets yet.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {tickets.map((t) => (
            <li key={t.id} className="bg-white rounded-xl shadow p-5">
              <div className="flex justify-between items-start mb-2">
                <p className="font-semibold text-gray-800 text-sm">{t.category}</p>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${STATUS_STYLES[t.status] ?? 'bg-gray-100 text-gray-600'}`}>
                  {t.status.replace(/_/g, ' ')}
                </span>
              </div>
              {t.other_text && <p className="text-sm text-gray-600 mb-2">{t.other_text}</p>}
              <p className="text-xs text-gray-400 mb-3">{new Date(t.created_at).toLocaleDateString('en-IN')}</p>

              {/* Replies */}
              {t.ticket_replies && t.ticket_replies.length > 0 && (
                <div className="border-t border-gray-100 pt-3 mb-3 space-y-2">
                  {t.ticket_replies.map((r) => {
                    // For admin replies, show translated version (user's language) if available;
                    // fall back to the English original so the user always sees something.
                    const displayText =
                      r.sender_role === 'admin' && r.reply_translated
                        ? r.reply_translated
                        : r.body;
                    return (
                      <div key={r.id} className={`text-sm rounded-lg px-3 py-2 ${r.sender_role === 'admin' ? 'bg-blue-50 text-blue-800' : 'bg-gray-50 text-gray-700'}`}>
                        <p className="text-xs font-semibold mb-0.5">{r.sender_role === 'admin' ? 'Support Team' : 'You'}</p>
                        <p>{displayText}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Add reply */}
              {t.status !== 'RESOLVED' && (
                <div className="flex gap-2 mt-2">
                  <input
                    value={replyText[t.id] ?? ''}
                    onChange={(e) => setReplyText((r) => ({ ...r, [t.id]: e.target.value }))}
                    placeholder="Add a comment…"
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => handleReply(t.id)}
                    disabled={replySubmitting[t.id] || !replyText[t.id]?.trim()}
                    className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    {replySubmitting[t.id] ? '…' : 'Send'}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
