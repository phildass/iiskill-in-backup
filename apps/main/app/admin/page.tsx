'use client';

import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@iiskills/hooks';
import GracePeriodManager from '@/components/GracePeriodManager';

const ALL_SITES = [
  { name: 'Learn Physics', subdomain: 'learn-physics.iiskills.in', slug: 'learn-physics' },
  { name: 'Learn Math', subdomain: 'learn-math.iiskills.in', slug: 'learn-math' },
  { name: 'Learn Chemistry', subdomain: 'learn-chemistry.iiskills.in', slug: 'learn-chemistry' },
  { name: 'Learn Geography', subdomain: 'learn-geography.iiskills.in', slug: 'learn-geography' },
  { name: 'Learn Aptitude', subdomain: 'learn-apt.iiskills.in', slug: 'learn-apt' },
  { name: 'Learn PR', subdomain: 'learn-pr.iiskills.in', slug: 'learn-pr' },
  { name: 'Learn AI', subdomain: 'learn-ai.iiskills.in', slug: 'learn-ai' },
  { name: 'Learn Management', subdomain: 'learn-management.iiskills.in', slug: 'learn-management' },
  { name: 'Learn Developer', subdomain: 'learn-developer.iiskills.in', slug: 'learn-developer' },
];

interface Stats {
  totalSites: number;
  totalCourses: number;
  totalModules: number;
  totalLessons: number;
}

interface SiteStat {
  modules: number;
  lessons: number;
}

/** Login form shown to unauthenticated visitors at /admin */
function AdminLoginForm() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [serverMisconfigured, setServerMisconfigured] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setServerMisconfigured(false);
    setSubmitting(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        // Reload so the UserProvider re-fetches /api/me with the new cookie
        window.location.reload();
      } else if (res.status === 500) {
        // Detect missing ADMIN_PASSWORD or other server-side misconfiguration
        setServerMisconfigured(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError((data as { error?: string }).error ?? 'Login failed. Please try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Server Misconfigured banner ────────────────────────────────────────────
  if (serverMisconfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral px-4">
        <div className="w-full max-w-lg">
          <div className="bg-white rounded-2xl shadow-xl border-2 border-red-300 overflow-hidden">
            <div className="bg-red-600 px-8 py-6">
              <div className="text-4xl mb-2 text-center">⚠️</div>
              <h1 className="text-2xl font-bold text-white text-center">Server Misconfigured</h1>
              <p className="text-red-100 text-sm text-center mt-1">
                Admin login is not available right now
              </p>
            </div>
            <div className="px-8 py-8 space-y-4">
              <p className="text-gray-700 text-sm leading-relaxed">
                The <code className="bg-gray-100 px-1 rounded font-mono">ADMIN_PASSWORD</code>{' '}
                environment variable is not set on this server. The admin dashboard cannot
                authenticate without it.
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800 space-y-2">
                <p className="font-semibold">To fix this:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Set <code className="bg-amber-100 px-1 rounded font-mono">ADMIN_PASSWORD</code> in your <code className="bg-amber-100 px-1 rounded font-mono">skills.env</code> file</li>
                  <li>Run <code className="bg-amber-100 px-1 rounded font-mono">./deploy-all.sh</code> to reload the process with the updated env</li>
                  <li>Verify with <code className="bg-amber-100 px-1 rounded font-mono">pm2 env main | grep ADMIN</code></li>
                </ol>
              </div>
              <button
                type="button"
                onClick={() => setServerMisconfigured(false)}
                className="w-full mt-4 text-sm text-primary hover:underline"
              >
                ← Try again
              </button>
            </div>
          </div>
          <p className="text-center text-xs text-gray-400 mt-4">
            <Link href="/" className="hover:text-primary transition-colors">
              ← Back to iiskills.in
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral px-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Header strip */}
          <div className="bg-primary px-8 py-6">
            <div className="text-4xl mb-2 text-center">🔐</div>
            <h1 className="text-2xl font-bold text-white text-center">Admin Login</h1>
            <p className="text-blue-100 text-sm text-center mt-1">iiskills.in Administration</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-8 py-8 space-y-6">
            <div>
              <label htmlFor="admin-password" className="block text-sm font-semibold text-gray-700 mb-2">
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                required
                autoComplete="current-password"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-sm"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                <span className="text-red-500 mt-0.5" aria-hidden="true">⚠</span>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          <Link href="/" className="hover:text-primary transition-colors">
            ← Back to iiskills.in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, loading } = useUser();
  const [stats, setStats] = useState<Stats>({
    totalSites: 0,
    totalCourses: 0,
    totalModules: 0,
    totalLessons: 0,
  });
  const [siteStats, setSiteStats] = useState<Record<string, SiteStat>>({});
  const [openTickets, setOpenTickets] = useState(0);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const isAdmin = user?.role === 'ADMIN';

  const fetchContentStats = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/content-stats', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setStats({
          totalSites: data.totalSites ?? 0,
          totalCourses: data.totalCourses ?? 0,
          totalModules: data.totalModules ?? 0,
          totalLessons: data.totalLessons ?? 0,
        });
        const lookup: Record<string, SiteStat> = {};
        (data.bySite ?? []).forEach(
          ({ site, modules, lessons }: { site: string; modules: number; lessons: number }) => {
            lookup[site] = { modules, lessons };
          },
        );
        setSiteStats(lookup);
      } else if (res.status === 500) {
        // Any 500 from an admin endpoint means server misconfiguration
        setFetchError('Server misconfigured — ADMIN_PASSWORD may be missing. Stats unavailable.');
      }
    } catch {
      // Network error — non-fatal, stats stay at zero
    }
  }, []);

  const fetchOpenTickets = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/tickets?status=open', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setOpenTickets(data.openCount ?? 0);
      }
      // Non-ok responses are non-fatal; ticket count stays at 0
    } catch {
      // Network error — non-fatal
    }
  }, []);

  useEffect(() => {
    if (!loading && isAdmin) {
      fetchContentStats();
      fetchOpenTickets();
    }
  }, [loading, isAdmin, fetchContentStats, fetchOpenTickets]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral">
        <div className="text-lg">Loading…</div>
      </div>
    );
  }

  // Unauthenticated: show login form
  if (!user) {
    return <AdminLoginForm />;
  }

  // Authenticated but not admin: show access denied
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral">
        <div className="text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-4">You do not have permission to view this page.</p>
          <Link href="/" className="text-blue-600 hover:underline">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
        <h1 className="text-4xl font-bold text-primary">Universal Admin Dashboard</h1>
        <button
          onClick={async () => {
            await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
            window.location.href = '/';
          }}
          className="self-start sm:self-auto text-sm font-medium text-gray-600 border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50 hover:text-red-600 hover:border-red-300 transition-colors"
        >
          Sign Out
        </button>
      </div>
      <p className="text-gray-600 mb-8">
        Manage all iiskills.in sites and content from one central location
      </p>

      {/* ── Server misconfiguration warning ───────────────── */}
      {fetchError && (
        <div className="mb-8 bg-amber-50 border border-amber-300 rounded-xl px-5 py-4 flex items-start gap-3">
          <span className="text-amber-500 text-xl mt-0.5" aria-hidden="true">⚠️</span>
          <div>
            <p className="font-semibold text-amber-800 text-sm">Server Misconfigured</p>
            <p className="text-amber-700 text-sm mt-0.5">{fetchError}</p>
          </div>
        </div>
      )}

      {/* ── Statistics Cards ──────────────────────────────── */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-semibold opacity-90 mb-1">Sites</h3>
              <p className="text-4xl font-bold">{stats.totalSites}</p>
            </div>
            <div className="text-4xl opacity-80">🌐</div>
          </div>
          <p className="text-xs opacity-75 mt-3">Active learn-* apps</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-semibold opacity-90 mb-1">Total Courses</h3>
              <p className="text-4xl font-bold">{stats.totalCourses}</p>
            </div>
            <div className="text-4xl opacity-80">📚</div>
          </div>
          <p className="text-xs opacity-75 mt-3">Across all sites</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-semibold opacity-90 mb-1">Modules</h3>
              <p className="text-4xl font-bold">{stats.totalModules}</p>
            </div>
            <div className="text-4xl opacity-80">📋</div>
          </div>
          <p className="text-xs opacity-75 mt-3">Course modules</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-semibold opacity-90 mb-1">Lessons</h3>
              <p className="text-4xl font-bold">{stats.totalLessons}</p>
            </div>
            <div className="text-4xl opacity-80">📖</div>
          </div>
          <p className="text-xs opacity-75 mt-3">Total lessons</p>
        </div>
      </div>

      {/* ── Quick Actions ─────────────────────────────────── */}
      <h2 className="text-2xl font-bold text-primary mb-6">Quick Actions</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {[
          { href: '/admin/users', icon: '👥', label: 'User Management', desc: 'View and manage users', border: 'border-blue-200 hover:border-blue-400' },
          { href: '/admin/entitlements', icon: '🎟️', label: 'Entitlements', desc: 'Grant/revoke paid access', border: 'border-green-200 hover:border-green-400' },
          { href: '/admin/admins', icon: '🔐', label: 'Admin Management', desc: 'Manage admin access', border: 'border-yellow-200 hover:border-yellow-400' },
          { href: '/admin/audit', icon: '📋', label: 'Audit Log', desc: 'View privileged action history', border: 'border-indigo-200 hover:border-indigo-400' },
          { href: '/admin/settings', icon: '⚙️', label: 'Settings', desc: 'Configure site settings', border: 'border-purple-200 hover:border-purple-400' },
          {
            href: '/admin/tickets',
            icon: '🎫',
            label: 'Tickets',
            desc: 'Manage support tickets',
            border: 'border-amber-200 hover:border-amber-400',
            badge: openTickets > 0 ? String(openTickets > 99 ? '99+' : openTickets) : undefined,
          },
          { href: '/admin/refund-requests', icon: '💸', label: 'Refund Requests', desc: 'Review refund requests', border: 'border-red-200 hover:border-red-400' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`relative bg-white border-2 ${item.border} rounded-lg shadow-md p-6 hover:shadow-lg transition text-center group`}
          >
            {item.badge && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow">
                {item.badge}
              </span>
            )}
            <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
              {item.icon}
            </div>
            <h3 className="font-bold text-lg text-gray-800 mb-2">{item.label}</h3>
            <p className="text-sm text-gray-600">{item.desc}</p>
          </Link>
        ))}
      </div>

      {/* ── Grace Period Manager ──────────────────────────── */}
      <h2 className="text-2xl font-bold text-primary mb-6">Grace Period Manager</h2>
      <div className="mb-12">
        <GracePeriodManager />
      </div>

      {/* ── Multi-Site Management ─────────────────────────── */}
      <h2 className="text-2xl font-bold text-primary mb-6">Multi-Site Management</h2>
      <div className="bg-white rounded-lg shadow-lg p-6 mb-12">
        <p className="text-gray-600 mb-6">
          Manage content across all iiskills learning platforms.
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_SITES.map((site) => {
            const stat = siteStats[site.subdomain] ?? { modules: 0, lessons: 0 };
            return (
              <div
                key={site.subdomain}
                className="border-2 border-gray-200 rounded-lg p-5 hover:border-blue-400 hover:shadow-lg transition bg-white"
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-bold text-lg text-gray-800">{site.name}</h4>
                  <span className="text-xs px-2 py-1 rounded-full font-semibold bg-green-100 text-green-800">
                    Online
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-4">{site.subdomain}</p>
                <div className="mb-4 space-y-1">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="mr-2">📋</span>
                    <span>{stat.modules} Modules</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="mr-2">📖</span>
                    <span>{stat.lessons} Lessons</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <a
                    href={`https://${site.subdomain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-blue-600 text-white text-center px-3 py-2 rounded text-sm font-semibold hover:bg-blue-700 transition"
                  >
                    Visit Site
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Quick Links ───────────────────────────────────── */}
      <h2 className="text-2xl font-bold text-primary mb-6">Quick Links</h2>
      <div className="bg-white rounded-lg shadow-lg p-6 mb-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <a
            href="https://iiskills.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-400 hover:shadow-md transition"
          >
            <span className="text-2xl mr-3">🏠</span>
            <span className="font-semibold text-gray-800">View Main Site</span>
          </a>
          <Link
            href="/admin/users"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-400 hover:shadow-md transition"
          >
            <span className="text-2xl mr-3">👥</span>
            <span className="font-semibold text-gray-800">Manage Users</span>
          </Link>
          <Link
            href="/admin/settings"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-400 hover:shadow-md transition"
          >
            <span className="text-2xl mr-3">⚙️</span>
            <span className="font-semibold text-gray-800">Site Settings</span>
          </Link>
        </div>
      </div>

      {/* ── Admin Navigation ──────────────────────────────── */}
      <h2 className="text-2xl font-bold text-primary mb-6">Admin Navigation</h2>
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-bold text-accent mb-4 flex items-center">
              <span className="text-2xl mr-2">👥</span>
              User &amp; System Management
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/admin/users" className="text-blue-600 hover:underline">
                  → Users - View and manage users
                </Link>
              </li>
              <li>
                <Link href="/admin/entitlements" className="text-blue-600 hover:underline">
                  → Entitlements - Grant/revoke paid access
                </Link>
              </li>
              <li>
                <Link href="/admin/admins" className="text-blue-600 hover:underline">
                  → Admin Management - Manage admins
                </Link>
              </li>
              <li>
                <Link href="/admin/audit" className="text-blue-600 hover:underline">
                  → Audit Log - View action history
                </Link>
              </li>
              <li>
                <Link href="/admin/tickets" className="text-blue-600 hover:underline">
                  → Tickets - Manage support tickets
                </Link>
              </li>
              <li>
                <Link href="/admin/settings" className="text-blue-600 hover:underline">
                  → Settings - Configure site settings
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Admin Briefing ────────────────────────────────── */}
      <h2 className="text-2xl font-bold text-primary mt-12 mb-6">
        🛡️ Admin Briefing: iiskills.in Launch Operations
      </h2>
      <div className="bg-white rounded-lg shadow-lg p-8 space-y-8 text-gray-700">
        <p className="text-gray-600 leading-relaxed">
          Welcome to the command center. Our v1.0 architecture is designed to give you
          &ldquo;God Mode&rdquo; over the platform while automating the heavy lifting of security
          and moderation. Below is your operational guide for day one.
        </p>

        {/* 1. God Mode */}
        <section>
          <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span>1.</span> The Global &ldquo;God Mode&rdquo;
          </h3>
          <p className="text-gray-600 mb-3">
            Your account is special. As long as <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">is_admin</code> is
            set to <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">true</code> in your Supabase profile:
          </p>
          <ul className="space-y-2 pl-4">
            <li className="flex items-start gap-2">
              <span className="text-green-500 font-bold mt-0.5">✓</span>
              <span><strong>Zero Paywalls:</strong> You will never see a &ldquo;Pay Now&rdquo; button or a
              restricted content wall.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500 font-bold mt-0.5">✓</span>
              <span><strong>Full Access:</strong> You can enter any <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">learn-*</code> app
              and view all lessons to verify content quality without needing a personal entitlement.</span>
            </li>
          </ul>
        </section>

        <hr className="border-gray-100" />

        {/* 2. Ticket Management */}
        <section>
          <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span>2.</span> The New Ticket Management System
          </h3>
          <p className="text-gray-600 mb-3">
            We have centralised all support. Your primary workspace is now the{' '}
            <Link href="/admin/tickets" className="text-blue-600 hover:underline font-medium">
              Admin Tickets Dashboard
            </Link>.
          </p>
          <ul className="space-y-3 pl-4">
            <li className="flex items-start gap-2">
              <span className="mt-0.5">🔔</span>
              <span><strong>The &ldquo;Not Seen Yet&rdquo; Badge:</strong> In your navbar, you will see a
              real-time count of tickets in the <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">NOT_SEEN_YET</code> status.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">🔄</span>
              <div>
                <strong>Status Workflow:</strong>
                <ul className="mt-2 space-y-1.5 pl-2">
                  <li className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-full bg-red-500" />
                    <span><strong>Not Seen Yet</strong> — New issues requiring immediate attention.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-full bg-blue-500" />
                    <span><strong>Under Review</strong> — Use this when investigating a payment or technical bug.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-full bg-green-500" />
                    <span><strong>Resolved</strong> — Once the student is satisfied, move the ticket here to clear your active queue.</span>
                  </li>
                </ul>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">💬</span>
              <span><strong>Direct Replies:</strong> You can reply directly to any ticket. These replies
              appear instantly in the student&apos;s dashboard.</span>
            </li>
          </ul>
        </section>

        <hr className="border-gray-100" />

        {/* 3. Moderation */}
        <section>
          <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span>3.</span> Automated Moderation &amp; The Strike System
          </h3>
          <p className="text-gray-600 mb-3">
            To protect the community, we&apos;ve implemented a &ldquo;fail-safe&rdquo; moderation hook.
          </p>
          <ul className="space-y-2 pl-4">
            <li className="flex items-start gap-2">
              <span className="text-red-500 font-bold mt-0.5">⚡</span>
              <span><strong>The 3-Strike Rule:</strong> Any message or ticket containing blacklisted
              terms will be blocked server-side. Upon the 3rd violation, the user&apos;s{' '}
              <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">is_banned</code> flag is automatically
              set to <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">true</code> and all their access is revoked.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold mt-0.5">🔧</span>
              <div>
                <strong>Manual Overrides</strong> — In the Admin User Management tool you can:
                <ul className="mt-1.5 space-y-1 pl-4 text-gray-600 list-disc">
                  <li>Reset a student&apos;s <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">strikes_count</code>.</li>
                  <li>Unban a user if an appeal is successful.</li>
                </ul>
              </div>
            </li>
          </ul>
        </section>

        <hr className="border-gray-100" />

        {/* 4. Deployment */}
        <section>
          <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
            <span>4.</span> Technical Reliability (The deploy-all.sh Engine)
          </h3>
          <p className="text-gray-600 mb-3">
            We are using an Atomic Deployment Process. If you need to push a content update:
          </p>
          <ol className="space-y-2 pl-4 list-decimal list-inside text-gray-600">
            <li>Run <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">./deploy-all.sh</code>.</li>
            <li>The script uses <strong>Turbo Serial Builds</strong> to prevent server memory crashes.</li>
            <li><strong>PM2 Reloads</strong> ensure students aren&apos;t kicked out of their lessons while you update the site.</li>
          </ol>
        </section>

        <hr className="border-gray-100" />

        {/* Operational Checklist */}
        <section>
          <h3 className="text-xl font-bold text-gray-900 mb-4">✅ Operational Checklist for Launch</h3>
          <ul className="space-y-3">
            {[
              {
                icon: '🪣',
                text: (
                  <>
                    <strong>Verify Storage:</strong> Ensure the{' '}
                    <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">ticket_proofs</code>{' '}
                    bucket in Supabase is active.
                  </>
                ),
              },
              {
                icon: '🔴',
                text: (
                  <>
                    <strong>Monitor &ldquo;Not Seen Yet&rdquo;:</strong> Keep the admin badge at zero to
                    maintain our &ldquo;Fast Revert&rdquo; promise.
                  </>
                ),
              },
              {
                icon: '🔐',
                text: (
                  <>
                    <strong>Safety First:</strong> Avoid sharing your Admin account credentials;
                    use the SQL Editor to promote other team members to Admin status individually.
                  </>
                ),
              },
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3 bg-gray-50 rounded-lg p-4 border border-gray-100">
                <span className="text-2xl">{item.icon}</span>
                <p className="text-gray-700 leading-relaxed">{item.text}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-5">
            <p className="text-blue-800 font-medium leading-relaxed">
              💡 <strong>Internal Policy:</strong> &ldquo;Our goal is 100% entitlement accuracy. If a
              user raises a ticket with payment proof, verify and grant access immediately.&rdquo;
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
