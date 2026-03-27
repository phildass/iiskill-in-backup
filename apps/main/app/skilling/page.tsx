import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Newsletter - Skilling — iiskills.in Platform Updates',
  description:
    'Latest updates, architectural changes, and best-practice guides for iiskills.in learners.',
};

const SUPPORT_TEXT =
  'If you have any issues, go to your dashboard and raise a ticket. We will revert as soon as possible.';

export default function SkillingPage() {
  return (
    <main className="min-h-screen bg-neutral">

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="bg-primary text-white py-14 px-8 text-center">
        <p className="text-blue-200 text-sm font-semibold uppercase tracking-widest mb-2">
          Platform Update · March 2026
        </p>
        <h1 className="text-4xl font-bold mb-3">🏗️ The New iiskills.in</h1>
        <p className="text-blue-100 text-lg max-w-2xl mx-auto">
          Built for Stability — we&apos;ve completely rewritten our core architecture to provide
          a seamless learning experience.
        </p>
      </header>

      {/* ── Body ───────────────────────────────────────────── */}
      <article className="max-w-3xl mx-auto py-14 px-8 space-y-14 text-charcoal">

        {/* 1 — Unified Dashboard */}
        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <span className="text-3xl">📊</span>
            1. Unified &ldquo;My Dashboard&rdquo;
          </h2>
          <p className="leading-relaxed text-charcoal/80 mb-4">
            We&apos;ve moved away from fragmented app views. Your new{' '}
            <Link href="/dashboard" className="text-accent hover:underline font-medium">My Dashboard</Link>{' '}
            is now the single source of truth for your learning journey.
          </p>
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            <div className="p-5 flex gap-4">
              <span className="text-2xl">🚫</span>
              <div>
                <p className="font-semibold text-gray-900">No More Ghost Paywalls</p>
                <p className="text-sm text-gray-600 mt-0.5">
                  If you&apos;ve paid for a course, the system recognises it instantly across all
                  learn-* applications — no refresh, no logout required.
                </p>
              </div>
            </div>
            <div className="p-5 flex gap-4">
              <span className="text-2xl">🏷️</span>
              <div>
                <p className="font-semibold text-gray-900">Status Badges</p>
                <p className="text-sm text-gray-600 mt-0.5">
                  Look for the{' '}
                  <span className="inline-block bg-green-100 text-green-800 text-xs font-bold px-2 py-0.5 rounded-full border border-green-200">PAID USER</span>{' '}
                  or{' '}
                  <span className="inline-block bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded-full border border-amber-200">ADMIN</span>{' '}
                  badges in your navigation bar to verify your current entitlements.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2 — Tickets */}
        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <span className="text-3xl">🎫</span>
            2. Direct Support via Tickets
          </h2>
          <p className="leading-relaxed text-charcoal/80 mb-4">
            To ensure faster response times and better tracking, we have retired email support.
            All help now flows through the in-app ticket system.
          </p>
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            <div className="p-5 flex gap-4">
              <span className="text-2xl">👆</span>
              <div>
                <p className="font-semibold text-gray-900">How to use it</p>
                <p className="text-sm text-gray-600 mt-0.5">
                  Navigate to{' '}
                  <Link href="/dashboard/tickets" className="text-accent hover:underline">
                    Dashboard → Tickets
                  </Link>{' '}
                  for payment issues or course queries.
                </p>
              </div>
            </div>
            <div className="p-5 flex gap-4">
              <span className="text-2xl">🗂️</span>
              <div>
                <p className="font-semibold text-gray-900">Structured Help</p>
                <p className="text-sm text-gray-600 mt-0.5">
                  Choose from specific categories like{' '}
                  <em>&ldquo;Payment Made Authorization Not Made&rdquo;</em> or{' '}
                  <em>&ldquo;Refund Requests&rdquo;</em> to reach the right specialist immediately.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4 text-blue-800 text-sm">
            {SUPPORT_TEXT}
          </div>
        </section>

        {/* 3 — Messages */}
        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <span className="text-3xl">💬</span>
            3. Course Messaging (Your Private Coordinator)
          </h2>
          <p className="leading-relaxed text-charcoal/80 mb-4">
            Under{' '}
            <Link href="/dashboard/messages" className="text-accent hover:underline">
              Dashboard → Messages
            </Link>
            , you now have a direct, threaded line to your course coordinators — scoped
            privately to each course you are enrolled in.
          </p>
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex gap-4">
            <span className="text-2xl">🔒</span>
            <p className="text-sm text-gray-700 leading-relaxed">
              Conversations are private between you and the coordinator. Replies appear
              below your original message in chronological order.
            </p>
          </div>
        </section>

        {/* Pro Tips */}
        <section>
          <h2 className="text-2xl font-bold mb-5 flex items-center gap-2">
            <span className="text-3xl">💡</span>
            Pro-Tips: Making the Best Use of iiskills.in
          </h2>
          <div className="space-y-4">
            {[
              {
                icon: '💳',
                title: 'One-Click Secure Payments',
                body: (
                  <>
                    When purchasing a new course like <strong>Learn AI</strong> or{' '}
                    <strong>Learn Developer</strong>, always ensure you are{' '}
                    <strong>logged in first</strong>. This allows the system to auto-fill your
                    details at the payment gateway, ensuring access is granted the moment the
                    transaction completes.
                  </>
                ),
              },
              {
                icon: '⚠️',
                title: 'Mind the Strike System',
                body: (
                  <>
                    Our automated moderation ensures a professional environment. Inappropriate
                    language in messages or tickets triggers an automatic{' '}
                    <strong>Strike</strong>. At{' '}
                    <strong className="text-red-600">3 Strikes = Permanent Ban</strong> —
                    always keep communications professional to ensure uninterrupted access.
                  </>
                ),
              },
              {
                icon: '📎',
                title: 'Ticket Efficiency',
                body: 'When raising a ticket, utilise the File Upload feature to attach payment screenshots. This reduces the "Under Review" time significantly.',
              },
              {
                icon: '🆓',
                title: 'Free Learning',
                body: (
                  <>
                    <strong>Learn Aptitude</strong> is free for all registered users. Use it to
                    sharpen your foundation while working through your paid certifications.
                  </>
                ),
              },
            ].map((tip) => (
              <div
                key={tip.title}
                className="bg-white rounded-xl border border-gray-200 p-5 flex gap-4"
              >
                <span className="text-2xl shrink-0">{tip.icon}</span>
                <div>
                  <p className="font-semibold text-gray-900 mb-1">{tip.title}</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{tip.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Deployment Note */}
        <section className="bg-gray-900 text-white rounded-xl p-7">
          <h2 className="text-xl font-bold mb-2">🚀 Important Deployment Note</h2>
          <p className="text-gray-300 leading-relaxed">
            Our team has implemented a new <strong className="text-white">Atomic Deployment
            Process</strong> to ensure zero downtime during updates. You may notice faster
            load times and smoother transitions between lessons.
          </p>
        </section>

        {/* Need Help */}
        <section className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
          <p className="text-xl font-bold text-blue-900 mb-2">Need Help?</p>
          <p className="text-blue-800 mb-5">{SUPPORT_TEXT}</p>
          <Link
            href="/dashboard/tickets"
            className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
          >
            Open My Dashboard →
          </Link>
        </section>

      </article>

      {/* ── Footer nav ─────────────────────────────────────── */}
      <div className="text-center py-10 text-sm text-charcoal/50 border-t border-gray-200">
        <Link href="/" className="hover:text-accent transition-colors">← Back to iiskills.in</Link>
      </div>

    </main>
  );
}
