'use client';

import Link from 'next/link';
import { Hero, AppLinksBar, Footer } from '@iiskills/ui';
import { useUser } from '@iiskills/hooks';

const APP_ID = 'learn-management' as const;

const FEATURES = [
  { emoji: '👑', title: 'Leadership & Influence',    description: 'Develop authentic leadership style, motivate teams, and influence outcomes across your organisation' },
  { emoji: '⚙️', title: 'Operations Management',     description: 'Optimise processes, manage supply chains, and drive operational excellence in any industry' },
  { emoji: '💰', title: 'Finance for Managers',       description: 'Read financial statements, manage budgets, and make data-driven business decisions' },
  { emoji: '🗺️', title: 'Business Strategy',         description: 'Create competitive strategies, analyse markets, and build sustainable business models' },
  { emoji: '👥', title: 'HR & People Management',    description: 'Master recruitment, performance management, team development, and organisational culture' },
  { emoji: '🏢', title: 'Organisational Behaviour',  description: 'Understand group dynamics, change management, and how organisations function at every level' },
];

export default function Home() {
  const { user } = useUser();
  const isAdmin = user?.role === 'ADMIN';
  const hasAccess =
    isAdmin ||
    (user?.role === 'STUDENT' &&
      (user as { role: 'STUDENT'; entitledCourses: string[] }).entitledCourses.includes(APP_ID));

  return (
    <>
      <AppLinksBar
        courseId={APP_ID}
        isPaid={true}
        isUserPaid={isAdmin || hasAccess}
        sampleUrl="/sample"
      />

      <main className="min-h-screen">
        {/* ── Hero ───────────────────────────────────────────── */}
        <Hero appId={APP_ID} noOverlay className="h-[70vh] md:h-[80vh] lg:h-[90vh]">
          <div className="text-white">
            {/* 💎 PAID badge — always shown, never conditional */}
            <div className="mb-4">
              <span className="inline-flex items-center gap-2 bg-yellow-400 text-yellow-900 font-bold px-5 py-2 rounded-full text-base shadow-lg">
                💎 PAID App
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-3">
              Become the Leader Every Team Needs
            </h1>
            <p className="text-lg sm:text-xl leading-relaxed font-normal mb-4">
              From leadership fundamentals to advanced strategy — build the management skills that drive real business results.
            </p>
          </div>
        </Hero>

        {/* ── Gradient CTA strip ──────────────────────────────── */}
        <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-10 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-4">
              <span className="inline-flex items-center gap-2 bg-yellow-400 text-yellow-900 font-bold px-5 py-2 rounded-full text-lg shadow-lg">
                💎 PAID App
              </span>
            </div>
            <p className="text-lg mb-6 opacity-90">
              Premium course — register and pay once for lifetime access.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/sample"
                className="inline-block bg-white text-indigo-600 px-8 py-4 rounded-lg font-bold shadow-lg hover:bg-gray-100 transition text-base sm:text-lg"
              >
                📖 Sample Lesson
              </Link>
              {isAdmin || hasAccess ? (
                <Link
                  href="/curriculum"
                  className="inline-block bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg font-bold hover:bg-white hover:text-indigo-600 transition text-base sm:text-lg"
                >
                  ▶ Enter Course
                </Link>
              ) : (
                <Link
                  href={`https://iiskills.in/register?courseId=${APP_ID}`}
                  className="inline-block bg-yellow-400 text-yellow-900 px-8 py-4 rounded-lg font-bold shadow-lg hover:bg-yellow-300 transition text-base sm:text-lg"
                >
                  💳 Pay Now &amp; Start
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* ── PAID access card — NO level picker ──────────────── */}
        <section className="py-16 px-4 bg-gradient-to-b from-white to-gray-50">
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-8 shadow-md">
              <div className="text-5xl mb-4">💎</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Full Access — All Modules Included
              </h2>
              <p className="text-gray-600 mb-6 leading-relaxed">
                One payment unlocks <strong>all modules</strong> from beginner to advanced,
                plus your certificate of completion.
              </p>
              {isAdmin || hasAccess ? (
                <Link
                  href="/curriculum"
                  className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition"
                >
                  ▶ Enter Course
                </Link>
              ) : (
                <Link
                  href={`https://iiskills.in/register?courseId=${APP_ID}`}
                  className="inline-block bg-yellow-400 hover:bg-yellow-300 text-yellow-900 px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition"
                >
                  💳 Pay Now &amp; Get Full Access
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* ── Features ────────────────────────────────────────── */}
        <section id="curriculum" className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-12">
              What You&apos;ll Master
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {FEATURES.map((f) => (
                <div key={f.title} className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                  <div className="text-4xl mb-4">{f.emoji}</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer appId={APP_ID} />
    </>
  );
}

