'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useUser } from '@iiskills/hooks';
import { createClient } from '@/app/lib/supabase';

type Tab = 'overview' | 'courses' | 'messages' | 'tickets' | 'profile';

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: 'overview', label: 'Overview', emoji: '📊' },
  { id: 'courses', label: 'My Courses', emoji: '📚' },
  { id: 'messages', label: 'Messages', emoji: '💬' },
  { id: 'tickets', label: 'Support', emoji: '🎫' },
  { id: 'profile', label: 'Profile', emoji: '👤' },
];

const ALL_COURSES = [
  { id: 'learn-physics', name: 'Learn Physics', emoji: '⚛️', url: 'https://learn-physics.iiskills.in', free: true },
  { id: 'learn-math', name: 'Learn Math', emoji: '📐', url: 'https://learn-math.iiskills.in', free: true },
  { id: 'learn-chemistry', name: 'Learn Chemistry', emoji: '🧪', url: 'https://learn-chemistry.iiskills.in', free: true },
  { id: 'learn-geography', name: 'Learn Geography', emoji: '🌍', url: 'https://learn-geography.iiskills.in', free: true },
  { id: 'learn-apt', name: 'Learn Aptitude', emoji: '🧠', url: 'https://learn-apt.iiskills.in', free: true },
  { id: 'learn-pr', name: 'Learn PR', emoji: '📣', url: 'https://learn-pr.iiskills.in', free: false },
  { id: 'learn-ai', name: 'Learn AI', emoji: '🤖', url: 'https://learn-ai.iiskills.in', free: false },
  { id: 'learn-management', name: 'Learn Management', emoji: '💼', url: 'https://learn-management.iiskills.in', free: false },
  { id: 'learn-developer', name: 'Learn Developer', emoji: '💻', url: 'https://learn-developer.iiskills.in', free: false },
];

/** Duration (ms) to display the confetti burst and payment banner. */
const CONFETTI_DURATION_MS = 3000;
function ConfettiBurst() {
  const COLOURS = ['#2563eb', '#16a34a', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
  const pieces = Array.from({ length: 48 }, (_, i) => ({
    id: i,
    colour: COLOURS[i % COLOURS.length],
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 0.6}s`,
    size: `${6 + Math.random() * 8}px`,
    duration: `${1.2 + Math.random() * 0.8}s`,
  }));
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-0 block rounded-sm animate-[confetti_1.4s_ease-in_forwards]"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            background: p.colour,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}

// ── Payment-success banner ────────────────────────────────────────────────────
function PaymentSuccessBanner({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-lg bg-green-600 text-white rounded-2xl shadow-2xl px-6 py-4 flex items-start gap-4"
    >
      <span className="text-3xl leading-none" aria-hidden="true">🎉</span>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-lg">Welcome to the Pro Tier!</p>
        <p className="text-sm opacity-90 mt-0.5">
          Your course is now unlocked. Start learning right away!
        </p>
      </div>
      <button
        onClick={onDismiss}
        aria-label="Dismiss"
        className="opacity-70 hover:opacity-100 shrink-0 text-xl leading-none"
      >
        ✕
      </button>
    </div>
  );
}

// ── Dashboard page (inner — needs Suspense because of useSearchParams) ────────
function DashboardContent() {
  const { user, loading } = useUser();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [dashboardData, setDashboardData] = useState<Record<string, unknown>>({});

  // ── payment=success: confetti + banner ─────────────────────────────────────
  const [showConfetti, setShowConfetti] = useState(false);
  const [showPayBanner, setShowPayBanner] = useState(false);

  useEffect(() => {
    if (searchParams.get('payment') === 'success') {
      setShowConfetti(true);
      setShowPayBanner(true);
      // Remove param from URL without reload
      const url = new URL(window.location.href);
      url.searchParams.delete('payment');
      window.history.replaceState({}, '', url.toString());
      // Auto-dismiss confetti after 3 s
      setTimeout(() => setShowConfetti(false), CONFETTI_DURATION_MS);
    }
  }, [searchParams]);

  // ── Realtime: refresh entitlements without page reload ─────────────────────
  // We store a locally-derived entitled-courses list that the Supabase
  // Realtime channel can append to the moment a new entitlement arrives.
  const [realtimeEntitlements, setRealtimeEntitlements] = useState<string[] | null>(null);
  const supabaseRef = useRef(createClient());

  useEffect(() => {
    if (!user) return;
    const supabase = supabaseRef.current;
    const userId = (user as { id?: string }).id;
    if (!userId) return;

    const channel = supabase
      .channel('dashboard-entitlements-refresh')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'entitlements',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const newAppId = (payload.new as { app_id?: string }).app_id ?? '';
          // Append new entitlement without reloading — merge with current list
          setRealtimeEntitlements((prev) => {
            const base = prev ?? (user as { entitledCourses?: string[] }).entitledCourses ?? [];
            return base.includes(newAppId) ? base : [...base, newAppId];
          });
        },
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  // ── /api/me fetch ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (user) {
      fetch('/api/me', { credentials: 'include' })
        .then((r) => r.json())
        .then((d) => setDashboardData(d))
        .catch(() => {});
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-500">Loading…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔐</div>
          <h1 className="text-2xl font-bold mb-2">Sign In Required</h1>
          <p className="text-gray-600 mb-6">Please sign in to view your dashboard.</p>
          <a
            href="https://iiskills.in/login"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  // Merge server-provided entitlements with any Realtime-received ones
  const effectiveEntitlements =
    realtimeEntitlements ??
    (user as { entitledCourses?: string[] }).entitledCourses ??
    [];

  return (
    <div className="min-h-screen bg-gray-50">
      {showConfetti && <ConfettiBurst />}
      {showPayBanner && (
        <PaymentSuccessBanner onDismiss={() => setShowPayBanner(false)} />
      )}

      {/* ── Header ────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold">
              {user.email.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold">
                Welcome back!
              </h1>
              <p className="opacity-80 text-sm">{user.email}</p>
              {user.role === 'ADMIN' && (
                <span className="inline-block mt-1 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full">
                  ADMIN
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab Navigation ────────────────────────────────── */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tab Content ───────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'overview' && (
          <OverviewTab
            user={user}
            effectiveEntitlements={effectiveEntitlements}
          />
        )}
        {activeTab === 'courses' && (
          <CoursesTab
            entitledCourses={
              user.role === 'ADMIN' ? ALL_COURSES.map((c) => c.id) : effectiveEntitlements
            }
          />
        )}
        {activeTab === 'messages' && (
          <MessagesTab />
        )}
        {activeTab === 'tickets' && (
          <TicketsTab userEmail={user.email} />
        )}
        {activeTab === 'profile' && (
          <ProfileTab user={user} dashboardData={dashboardData} />
        )}
      </div>
    </div>
  );
}

// ── Suspense wrapper (required for useSearchParams in Next.js App Router) ─────
export default function Dashboard() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-lg text-gray-500">Loading…</div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

// ── Overview Tab ─────────────────────────────────────────────────────────────

function OverviewTab({
  user,
  effectiveEntitlements,
}: {
  user: { email: string; role: string; entitledCourses?: string[] };
  effectiveEntitlements: string[];
}) {
  const freeCourses = ALL_COURSES.filter((c) => c.free);
  const entitledPaid = user.role === 'ADMIN'
    ? ALL_COURSES.filter((c) => !c.free)
    : ALL_COURSES.filter((c) => !c.free && effectiveEntitlements.includes(c.id));

  return (
    <div className="space-y-8">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow p-6">
          <div className="text-3xl mb-2">🆓</div>
          <h3 className="font-bold text-lg text-gray-800 mb-1">Free Courses</h3>
          <p className="text-3xl font-extrabold text-green-600">{freeCourses.length}</p>
          <p className="text-sm text-gray-500 mt-1">Always accessible</p>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="text-3xl mb-2">⭐</div>
          <h3 className="font-bold text-lg text-gray-800 mb-1">Premium Courses</h3>
          <p className="text-3xl font-extrabold text-orange-600">{entitledPaid.length}</p>
          <p className="text-sm text-gray-500 mt-1">Enrolled courses</p>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="text-3xl mb-2">📚</div>
          <h3 className="font-bold text-lg text-gray-800 mb-1">Total Available</h3>
          <p className="text-3xl font-extrabold text-blue-600">{freeCourses.length + entitledPaid.length}</p>
          <p className="text-sm text-gray-500 mt-1">Courses you can access</p>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">🆓 Free Courses — Available Now</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {freeCourses.map((c) => (
            <a
              key={c.id}
              href={c.url}
              className="bg-white rounded-xl shadow p-5 flex items-center gap-4 hover:shadow-md transition border-l-4 border-green-500"
            >
              <span className="text-3xl">{c.emoji}</span>
              <div>
                <p className="font-bold text-gray-900">{c.name}</p>
                <p className="text-xs text-green-600 font-semibold">FREE</p>
              </div>
            </a>
          ))}
        </div>
      </div>

      {entitledPaid.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">⭐ My Premium Courses</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {entitledPaid.map((c) => (
              <a
                key={c.id}
                href={c.url}
                className="bg-white rounded-xl shadow p-5 flex items-center gap-4 hover:shadow-md transition border-l-4 border-amber-500"
              >
                <span className="text-3xl">{c.emoji}</span>
                <div>
                  <p className="font-bold text-gray-900">{c.name}</p>
                  <p className="text-xs text-amber-600 font-semibold">ENROLLED</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {entitledPaid.length === 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-amber-800 mb-2">🌟 Unlock Premium Courses</h2>
          <p className="text-gray-700 mb-4">
            Get access to 4 expert-level professional courses to advance your career.
          </p>
          <a
            href="https://iiskills.in/register"
            className="inline-block bg-amber-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-amber-700 transition"
          >
            Explore Premium Courses
          </a>
        </div>
      )}
    </div>
  );
}

// ── Courses Tab ──────────────────────────────────────────────────────────────

function CoursesTab({ entitledCourses }: { entitledCourses: string[] }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Courses</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {ALL_COURSES.map((course) => {
          const hasAccess = course.free || entitledCourses.includes(course.id);
          return (
            <div
              key={course.id}
              className={`bg-white rounded-xl shadow p-6 border-2 ${
                course.free ? 'border-green-200' : hasAccess ? 'border-amber-200' : 'border-gray-100'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <span className="text-3xl">{course.emoji}</span>
                <span
                  className={`text-xs font-bold px-2 py-1 rounded-full ${
                    course.free
                      ? 'bg-green-100 text-green-700'
                      : hasAccess
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {course.free ? 'FREE' : hasAccess ? 'ENROLLED' : 'LOCKED'}
                </span>
              </div>
              <h3 className="font-bold text-lg text-gray-900 mb-3">{course.name}</h3>
              {hasAccess ? (
                <a
                  href={course.url}
                  className="block text-center bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition text-sm"
                >
                  Open Course →
                </a>
              ) : (
                <a
                  href="https://iiskills.in/register"
                  className="block text-center bg-gray-100 text-gray-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition text-sm"
                >
                  Unlock Course
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Messages Tab ─────────────────────────────────────────────────────────────

function MessagesTab() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Messages</h2>
      <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
        <p className="text-4xl mb-3">💬</p>
        <p className="font-semibold text-gray-700 mb-1">Course Messages</p>
        <p className="text-sm">
          Course messages are available for paid course enrollees. Enrol in a paid course to
          message your course coordinator.
        </p>
      </div>
    </div>
  );
}

// ── Tickets Tab ──────────────────────────────────────────────────────────────

function TicketsTab({ userEmail }: { userEmail: string }) {
  const [tickets, setTickets] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ issue_type: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');

  useEffect(() => {
    fetch('/api/tickets', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setTickets(Array.isArray(d.tickets) ? d.tickets : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.issue_type || !form.description) return;
    setSubmitting(true);
    setSubmitMsg('');
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...form, email: userEmail }),
      });
      if (res.ok) {
        setSubmitMsg('Ticket submitted successfully!');
        setForm({ issue_type: '', description: '' });
      } else {
        setSubmitMsg('Failed to submit ticket. Please try again.');
      }
    } catch {
      setSubmitMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Support Tickets</h2>

      {/* Submit new ticket */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h3 className="font-bold text-lg text-gray-800 mb-4">Submit a New Ticket</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Issue Type</label>
            <select
              value={form.issue_type}
              onChange={(e) => setForm((f) => ({ ...f, issue_type: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select an issue type…</option>
              <option value="payment_auth_not_made">Payment Made, Auth Not Made</option>
              <option value="payment_wrongly_made_refund">Payment Wrongly Made, Refund</option>
              <option value="paid_course_not_satisfactory">Paid Course Not Satisfactory</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={4}
              maxLength={500}
              placeholder="Describe your issue…"
              required
            />
          </div>
          {submitMsg && (
            <p
              className={`text-sm font-medium ${
                submitMsg.includes('success') ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {submitMsg}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {submitting ? 'Submitting…' : 'Submit Ticket'}
          </button>
        </form>
      </div>

      {/* Ticket list */}
      <div>
        <h3 className="font-bold text-lg text-gray-800 mb-4">My Tickets</h3>
        {loading ? (
          <p className="text-gray-500 text-sm">Loading tickets…</p>
        ) : tickets.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
            <p className="text-4xl mb-2">🎫</p>
            <p>No tickets submitted yet.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {(tickets as Array<{ id: string; issue_type: string; status: string; created_at: string }>).map((t) => (
              <li key={t.id} className="bg-white rounded-xl shadow p-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-800">{t.issue_type}</span>
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-full ${
                      t.status === 'resolved'
                        ? 'bg-green-100 text-green-700'
                        : t.status === 'under_review'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {t.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(t.created_at).toLocaleDateString('en-IN')}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ── Profile Tab ──────────────────────────────────────────────────────────────

function ProfileTab({
  user,
  dashboardData,
}: {
  user: { email: string; role: string };
  dashboardData: Record<string, unknown>;
}) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h2>
      <div className="bg-white rounded-xl shadow p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Email
            </label>
            <p className="text-gray-900 font-medium">{user.email}</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Role
            </label>
            <span
              className={`inline-block text-sm font-bold px-3 py-1 rounded-full ${
                user.role === 'ADMIN'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {user.role}
            </span>
          </div>
          {typeof dashboardData.user === 'object' && dashboardData.user !== null && (
            <div className="pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-600">
                Additional profile data is managed in your account settings.
              </p>
              <a
                href="https://iiskills.in/profile"
                className="inline-block mt-3 text-blue-600 hover:underline text-sm font-medium"
              >
                Edit Profile →
              </a>
            </div>
          )}
        </div>
      </div>

      {user.role === 'ADMIN' && (
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-5">
          <h3 className="font-bold text-yellow-800 mb-2">🔐 Admin Access</h3>
          <p className="text-sm text-yellow-700 mb-3">
            You have administrator privileges on this platform.
          </p>
          <Link
            href="/admin"
            className="inline-block bg-yellow-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-yellow-700 transition text-sm"
          >
            Open Admin Dashboard
          </Link>
        </div>
      )}
    </div>
  );
}
