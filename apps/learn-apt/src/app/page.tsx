'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { TESTS } from '@/lib/tests';
import { loadGuestResult } from '@/lib/guest';
import type { GuestResult } from '@/lib/guest';
import { AppLinksBar, Hero, Footer, GuestBanner } from '@iiskills/ui';
import { useUser } from '@iiskills/hooks';

const MAIN_TICKETS_URL = 'https://iiskills.in/dashboard/tickets';
const MAIN_LOGIN_URL = 'https://iiskills.in/login';
const MAIN_REGISTER_URL = 'https://iiskills.in/register';

export default function Home() {
  // Hydrate completion state from GuestStorage after mount (avoids SSR mismatch)
  const [results, setResults] = useState<Record<string, GuestResult | null>>({});
  const { user } = useUser();

  useEffect(() => {
    const map: Record<string, GuestResult | null> = {};
    for (const t of TESTS) {
      map[t.id] = loadGuestResult(t.id);
    }
    setResults(map);
  }, []);

  const completedCount = Object.values(results).filter(Boolean).length;

  return (
    <>
    <main className="min-h-screen bg-gray-50">
      {/* ── App nav strip (Curriculum + Start Learning) ── */}
      <AppLinksBar
        courseId="learn-apt"
        isPaid={false}
        isUserPaid={true}
      />

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <Hero appId="learn-apt" noOverlay className="h-[60vh] md:h-[70vh]">
        <div className="text-white">
          {/* FREE badge — shown once, in the hero only */}
          <div className="mb-4">
            <span className="inline-flex items-center gap-2 bg-green-400 text-green-900 font-bold px-5 py-2 rounded-full text-base shadow-lg">
              ✨ FREE Course
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            Aptitude Test Battery 🧠
          </h1>
          <p className="text-xl opacity-90 max-w-2xl leading-relaxed">
            8 comprehensive tests. Instant AI career analysis after every test.
            Your scores are saved privately in your browser.
          </p>
          {completedCount > 0 && (
            <p className="mt-4 text-green-300 font-semibold text-sm">
              ✅ {completedCount} of {TESTS.length} tests completed
            </p>
          )}
        </div>
      </Hero>

      {/* ── CTA strip ─────────────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-lg mb-4 opacity-90">
            Completely free — no account needed, start any test right now.
          </p>
          <Link
            href="#curriculum"
            className="inline-block bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg font-bold hover:bg-white hover:text-indigo-600 transition-all duration-200 text-base sm:text-lg"
          >
            ▶ Enter
          </Link>
        </div>
      </section>

      {/* ── Test grid ─────────────────────────────────────────────── */}
      <div id="curriculum" className="max-w-6xl mx-auto px-4 py-12">
        <GuestBanner />

        <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center mt-6">
          Your 8-Test Battery
        </h2>
        <p className="text-center text-gray-500 text-sm mb-10">
          Each test includes an AI career report. Guest mode — zero friction, no account needed.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TESTS.map((test) => {
            const saved = results[test.id];
            const done = !!saved;
            const pct = done ? Math.round((saved!.score / saved!.total) * 100) : null;

            return (
              <Link
                key={test.id}
                href={`/test/${test.id}`}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col relative"
              >
                {/* Completion badge */}
                {done && (
                  <span className="absolute top-3 right-3 text-green-500 text-lg" title="Completed">
                    ✅
                  </span>
                )}

                <div className="text-4xl mb-3">{test.emoji}</div>
                <h3 className="text-base font-bold text-gray-900 mb-1 pr-6">{test.title}</h3>

                {/* Career path tag */}
                <span className="inline-block text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full mb-2 w-fit">
                  {test.careerTag}
                </span>

                <p className="text-xs text-gray-500 leading-relaxed flex-1">{test.desc}</p>

                <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
                  <span>📝 {test.questions.length} Qs</span>
                  <span>⏱ {test.minutes} min</span>
                </div>

                {/* Previous score strip */}
                {done && pct !== null ? (
                  <div className="mt-3 text-xs bg-green-50 text-green-700 border border-green-200 rounded-lg px-3 py-1.5 font-medium">
                    Best: {saved!.score}/{saved!.total} ({pct}%) · {saved!.date}
                  </div>
                ) : (
                  <div className="mt-3 bg-indigo-600 group-hover:bg-indigo-700 text-white text-center py-2 rounded-lg text-sm font-bold transition">
                    Start Test →
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        <p className="text-center text-xs text-gray-400 mt-10">
          🔒 No account needed · Scores & AI analyses are saved locally in your browser ·{' '}
          <span className="text-green-600 font-medium">🆓 Always free</span>
        </p>
      </div>

      {/* ── Support section ────────────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
          <p className="text-lg font-bold text-blue-900 mb-2">🎫 Need Support?</p>
          {user ? (
            <>
              <p className="text-blue-800 text-sm mb-4">
                As a registered user, you can raise a support ticket directly from your dashboard.
              </p>
              <a
                href={MAIN_TICKETS_URL}
                className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition text-sm"
              >
                Raise a Ticket →
              </a>
            </>
          ) : (
            <>
              <p className="text-blue-800 text-sm mb-4">
                The support ticket system is available to all registered iiskills users — even on
                this free course. Please log in or register to raise a ticket.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={MAIN_LOGIN_URL}
                  className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition text-sm"
                >
                  Log In to Get Help
                </a>
                <a
                  href={MAIN_REGISTER_URL}
                  title="Please register or login to raise a support ticket."
                  className="inline-block bg-white text-blue-600 border-2 border-blue-600 px-6 py-3 rounded-lg font-bold hover:bg-blue-50 transition text-sm"
                >
                  Register for Free
                </a>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
    <Footer appId="learn-apt" />
    </>
  );
}
