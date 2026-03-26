'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useUser } from '@iiskills/hooks';

const SUPPORT_TEXT =
  'If you have any issues, go to your dashboard and raise a ticket. We will revert as soon as possible.';

const ALL_COURSES = [
  { id: 'learn-physics', name: 'Learn Physics', free: true },
  { id: 'learn-math', name: 'Learn Math', free: true },
  { id: 'learn-chemistry', name: 'Learn Chemistry', free: true },
  { id: 'learn-geography', name: 'Learn Geography', free: true },
  { id: 'learn-apt', name: 'Learn Aptitude', free: true },
  { id: 'learn-pr', name: 'Learn PR', free: false },
  { id: 'learn-ai', name: 'Learn AI', free: false },
  { id: 'learn-management', name: 'Learn Management', free: false },
  { id: 'learn-developer', name: 'Learn Developer', free: false },
];

interface Thread {
  id: string;
  course_app_id: string;
  created_at: string;
  course_messages: Array<{ id: string; body: string; sender_role: string; created_at: string }>;
}

export default function MessagesPage() {
  const { user, loading } = useUser();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null);
  const [threadMessages, setThreadMessages] = useState<Thread['course_messages']>([]);
  const [newMessage, setNewMessage] = useState('');
  const [newCourse, setNewCourse] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadThreads = useCallback(async () => {
    setLoadingThreads(true);
    try {
      const res = await fetch('/api/messages', { credentials: 'include' });
      const data = await res.json();
      setThreads(Array.isArray(data.threads) ? data.threads : []);
    } catch {
      // non-fatal
    } finally {
      setLoadingThreads(false);
    }
  }, []);

  const loadThread = useCallback(async (thread: Thread) => {
    setSelectedThread(thread);
    try {
      const res = await fetch(`/api/messages/${thread.id}`, { credentials: 'include' });
      const data = await res.json();
      setThreadMessages(Array.isArray(data.messages) ? data.messages : []);
    } catch {
      setThreadMessages([]);
    }
  }, []);

  useEffect(() => {
    if (user) loadThreads();
  }, [user, loadThreads]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-500">Loading…</p></div>;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-3">🔐</div>
          <p className="text-gray-600 mb-4">Please sign in to view messages.</p>
          <a href="https://iiskills.in/login" className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition">Sign In</a>
        </div>
      </div>
    );
  }

  const entitledCourses = user.role === 'ADMIN' ? ALL_COURSES.map((c) => c.id) : ((user as { entitledCourses?: string[] }).entitledCourses ?? []);
  const accessibleCourses = ALL_COURSES.filter((c) => c.free || entitledCourses.includes(c.id));

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      let res: Response;
      if (selectedThread) {
        res = await fetch(`/api/messages/${selectedThread.id}`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body: newMessage }),
        });
      } else {
        if (!newCourse) { setError('Select a course first.'); setSubmitting(false); return; }
        res = await fetch('/api/messages', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ courseAppId: newCourse, body: newMessage }),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to send message.');
      } else {
        setNewMessage('');
        setSuccess('Message sent!');
        await loadThreads();
        if (selectedThread) {
          const updated = await fetch(`/api/messages/${selectedThread.id}`, { credentials: 'include' });
          const d = await updated.json();
          setThreadMessages(Array.isArray(d.messages) ? d.messages : []);
        } else if (data.thread) {
          await loadThread(data.thread as Thread);
        }
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard" className="text-blue-600 hover:underline text-sm">← Dashboard</Link>
        <h1 className="text-2xl font-bold text-gray-900">Course Messages</h1>
      </div>

      <p className="text-sm text-gray-500 mb-6">{SUPPORT_TEXT}</p>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Thread list */}
        <div className="lg:col-span-1">
          <h2 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">My Threads</h2>
          {loadingThreads ? (
            <p className="text-gray-400 text-sm">Loading…</p>
          ) : threads.length === 0 ? (
            <div className="bg-white rounded-xl shadow p-5 text-center text-gray-500 text-sm">
              <p className="text-3xl mb-2">💬</p>
              <p>No threads yet. Start a conversation below.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {threads.map((t) => (
                <li key={t.id}>
                  <button
                    onClick={() => loadThread(t)}
                    className={`w-full text-left p-4 rounded-xl shadow border-2 transition ${selectedThread?.id === t.id ? 'border-blue-500 bg-blue-50' : 'border-gray-100 bg-white hover:border-blue-300'}`}
                  >
                    <p className="font-semibold text-gray-800 text-sm">{t.course_app_id}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{t.course_messages?.length ?? 0} messages</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Message panel */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow p-6 flex flex-col gap-4">
          {selectedThread ? (
            <>
              <div className="flex justify-between items-center">
                <h2 className="font-semibold text-gray-800">{selectedThread.course_app_id}</h2>
                <button onClick={() => { setSelectedThread(null); setThreadMessages([]); }} className="text-xs text-gray-400 hover:text-gray-600">✕ Close</button>
              </div>
              <div className="flex-1 space-y-3 max-h-96 overflow-y-auto">
                {threadMessages.map((m) => (
                  <div key={m.id} className={`flex ${m.sender_role === 'admin' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-xs rounded-xl px-4 py-2.5 text-sm ${m.sender_role === 'admin' ? 'bg-blue-100 text-blue-900' : 'bg-gray-100 text-gray-800'}`}>
                      <p className="text-xs font-semibold mb-1 opacity-60">{m.sender_role === 'admin' ? 'Coordinator' : 'You'}</p>
                      <p>{m.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSend} className="flex gap-2">
                <input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type a message…" className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" required />
                <button type="submit" disabled={submitting} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition">Send</button>
              </form>
            </>
          ) : (
            <>
              <h2 className="font-semibold text-gray-800">Start a New Thread</h2>
              <form onSubmit={handleSend} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                  <select value={newCourse} onChange={(e) => setNewCourse(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" required>
                    <option value="">Select a course…</option>
                    {accessibleCourses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea value={newMessage} onChange={(e) => setNewMessage(e.target.value)} rows={4} placeholder="Write your message to the course coordinator…" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" required />
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                {success && <p className="text-sm text-green-600">{success}</p>}
                <button type="submit" disabled={submitting} className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition">
                  {submitting ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            </>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && !selectedThread && null}
        </div>
      </div>
    </div>
  );
}
