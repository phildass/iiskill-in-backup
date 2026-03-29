'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import Hero from './HeroManager';
import Footer from './Footer';
import AppLinksBar from './AppLinksBar';
import { useUser } from '@iiskills/hooks';

const LEVELS = [
  {
    id: 'basic',
    label: 'Basic',
    emoji: '🟢',
    description: 'Build fundamental understanding from scratch',
    color: 'bg-green-600 hover:bg-green-700',
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    emoji: '🔵',
    description: 'Apply concepts to real-world scenarios',
    color: 'bg-blue-600 hover:bg-blue-700',
  },
  {
    id: 'advanced',
    label: 'Advanced',
    emoji: '🟣',
    description: 'Master-level expertise and certification',
    color: 'bg-purple-600 hover:bg-purple-700',
  },
];

export interface FeatureItem {
  emoji: string;
  title: string;
  description: string;
}

export interface TriLevelLandingPageProps {
  appId: string;
  appName: string;
  headline?: string;
  subheadline?: string;
  features?: FeatureItem[];
  isFree?: boolean;
  heroGradient?: string;
  heroImage?: string | null;
  sampleModuleId?: number;
  sampleLessonId?: number;
}

/**
 * TriLevelLandingPage
 *
 * Unified landing page for all learning apps.
 * - Shows hero background image from the app's public/images folder.
 * - Free / Paid badge.
 * - Basic / Intermediate / Advanced level entry points.
 * - "Sample Lesson" and "Enter" CTAs.
 * - Certificate warning dialog when skipping levels (paid apps only).
 */
export default function TriLevelLandingPage({
  appId,
  appName,
  headline,
  subheadline,
  features = [],
  isFree = true,
  sampleModuleId = 1,
  sampleLessonId = 1,
}: TriLevelLandingPageProps) {
  const { user } = useUser();

  const isAdmin = user?.role === 'ADMIN';
  const isPaid = !isFree;
  // For STUDENT users, check if this app is in their entitled courses list
  const hasAccess =
    isAdmin ||
    (user?.role === 'STUDENT' &&
      (user as { role: 'STUDENT'; entitledCourses: string[]; email: string }).entitledCourses.includes(appId));

  const [confirmLevel, setConfirmLevel] = useState<(typeof LEVELS)[number] | null>(null);
  const [certWarningChecked, setCertWarningChecked] = useState(false);
  const confirmRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (confirmLevel && confirmRef.current) {
      confirmRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [confirmLevel]);

  const handleLevelClick = (level: (typeof LEVELS)[number]) => {
    // Paid course, user has no access → send to register/payment
    if (isPaid && !hasAccess) {
      window.location.href = `https://iiskills.in/register?courseId=${appId}`;
      return;
    }
    if (level.id === 'basic') {
      window.location.href = '/modules/1/lesson/1';
      return;
    }
    // Paid course, user has access but wants to skip levels → cert warning
    if (isPaid && !isAdmin) {
      setConfirmLevel(level);
      setCertWarningChecked(false);
    } else {
      window.location.href = `/curriculum?level=${level.id}`;
    }
  };

  const handleConfirmSkip = () => {
    if (!certWarningChecked || !confirmLevel) return;
    window.location.href = `/curriculum?level=${confirmLevel.id}`;
  };

  const sampleLessonUrl = `/modules/${sampleModuleId}/lesson/${sampleLessonId}`;

  return (
    <>
    {/* ── App nav strip (badge + sample + continue) ────────── */}
    <AppLinksBar
      courseId={appId}
      isPaid={isPaid}
      isUserPaid={isFree || isAdmin || hasAccess}
      sampleUrl={sampleLessonUrl}
    />
    <main className="min-h-screen">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <Hero appId={appId} noOverlay className="h-[70vh] md:h-[80vh] lg:h-[90vh]">
        <div className="text-white">
          {/* Free / Paid badge inside the hero so it is visible over the image */}
          <div className="mb-4">
            {isFree ? (
              <span className="inline-flex items-center gap-2 bg-green-400 text-green-900 font-bold px-5 py-2 rounded-full text-base shadow-lg">
                🆓 Free Course
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 bg-yellow-400 text-yellow-900 font-bold px-5 py-2 rounded-full text-base shadow-lg">
                💎 PAID App
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-3">
            {headline ?? appName}
          </h1>
          {subheadline && (
            <p className="text-lg sm:text-xl leading-relaxed font-normal mb-4">{subheadline}</p>
          )}
        </div>
      </Hero>

      {/* ── Free / Paid + CTA ───────────────────────────────── */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-4">
            {isFree ? (
              <span className="inline-flex items-center gap-2 bg-green-400 text-green-900 font-bold px-5 py-2 rounded-full text-lg shadow-lg">
                🆓 Free Course
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 bg-yellow-400 text-yellow-900 font-bold px-5 py-2 rounded-full text-lg shadow-lg">
                💎 PAID App
              </span>
            )}
          </div>
          <p className="text-lg mb-6 opacity-90">
            {isFree
              ? 'Completely free — start learning today, no payment required.'
              : 'Premium course — register and pay once for lifetime access.'}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-4">
            <Link
              href={sampleLessonUrl}
              className="inline-block bg-white text-indigo-600 px-8 py-4 rounded-lg font-bold shadow-lg hover:bg-gray-100 hover:shadow-xl transition-all duration-200 text-base sm:text-lg"
            >
              📖 Sample Lesson
            </Link>
            {isFree || isAdmin || hasAccess ? (
              <Link
                href="/curriculum"
                className="inline-block bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg font-bold hover:bg-white hover:text-indigo-600 transition-all duration-200 text-base sm:text-lg"
              >
                ▶ Enter
              </Link>
            ) : (
              <Link
                href={`https://iiskills.in/register?courseId=${appId}`}
                className="inline-block bg-yellow-400 text-yellow-900 px-8 py-4 rounded-lg font-bold shadow-lg hover:bg-yellow-300 hover:shadow-xl transition-all duration-200 text-base sm:text-lg"
              >
                💳 Pay Now &amp; Start
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ── Level Selection (FREE apps only) / PAID CTA ────────── */}
      {isFree ? (
        <section className="py-16 px-4 bg-gradient-to-b from-white to-gray-50">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
                Choose Your Level
              </h2>
              <p className="text-lg text-gray-600">
                Choose your starting point. We recommend starting at Basic to stay
                certificate-eligible.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {LEVELS.map((level) => (
                <button
                  key={level.id}
                  onClick={() => handleLevelClick(level)}
                  className={`${level.color} text-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col items-center text-center focus:outline-none focus:ring-4 focus:ring-blue-300`}
                >
                  <span className="text-5xl mb-3">{level.emoji}</span>
                  <h3 className="text-2xl font-bold mb-2">{level.label}</h3>
                  <p className="text-sm opacity-90">{level.description}</p>
                </button>
              ))}
            </div>

            {/* Certificate warning dialog */}
            {confirmLevel && (
              <div
                ref={confirmRef}
                className="mt-8 bg-amber-50 border-2 border-amber-400 rounded-xl p-6 shadow-lg max-w-2xl mx-auto"
              >
                <h3 className="text-xl font-bold text-amber-800 mb-3">
                  ⚠️ Skipping to {confirmLevel.label}
                </h3>
                <p className="text-gray-700 mb-4">
                  We recommend starting at <strong>Basic</strong> to build a strong foundation and
                  remain eligible for a <strong>certificate</strong>.
                </p>
                <p className="text-gray-700 mb-5">
                  If you skip levels, you will be{' '}
                  <strong>ineligible for a certificate</strong> for this course.
                </p>
                <label className="flex items-start gap-3 cursor-pointer mb-5">
                  <input
                    type="checkbox"
                    checked={certWarningChecked}
                    onChange={(e) => setCertWarningChecked(e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-gray-400 accent-amber-600"
                  />
                  <span className="text-gray-800 font-medium">
                    I understand I will be ineligible for a certificate for this course.
                  </span>
                </label>
                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={handleConfirmSkip}
                    disabled={!certWarningChecked}
                    className="bg-amber-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Continue to {confirmLevel.label}
                  </button>
                  <button
                    onClick={() => setConfirmLevel(null)}
                    className="bg-gray-200 text-gray-800 px-6 py-2.5 rounded-lg font-bold hover:bg-gray-300 transition"
                  >
                    Start at Basic Instead
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      ) : (
        /* ── PAID app: direct access CTA (no level picker) ──── */
        <section className="py-16 px-4 bg-gradient-to-b from-white to-gray-50">
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-8 shadow-md">
              <div className="text-5xl mb-4">💎</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Full Access — All Levels Included
              </h2>
              <p className="text-gray-600 mb-6 leading-relaxed">
                One payment unlocks <strong>all modules</strong> from beginner to advanced,
                plus your certificate of completion.
              </p>
              {hasAccess || isAdmin ? (
                <a
                  href="/modules/1/lesson/1"
                  className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition"
                >
                  ▶ Enter Course
                </a>
              ) : (
                <a
                  href={`https://iiskills.in/register?courseId=${appId}`}
                  className="inline-block bg-yellow-400 hover:bg-yellow-300 text-yellow-900 px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition"
                >
                  💳 Pay Now &amp; Get Full Access
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Features ─────────────────────────────────────────── */}
      {features.length > 0 && (
        <section id="curriculum" className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-12">
              What You&apos;ll Master
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow duration-200 border border-gray-100"
                >
                  <div className="text-4xl mb-4">{feature.emoji}</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
    <Footer appId={appId} />
    </>
  );
}
