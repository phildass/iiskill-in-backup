'use client';

import { useState, useEffect } from 'react';

/**
 * AppLinksBar
 *
 * A compact navigation strip rendered at the top of every learning subdomain.
 * Shows:
 *   - A 💎 PAID / ✨ FREE badge
 *   - "📚 Curriculum" smooth-scroll link (always)
 *   - "📖 Sample Lesson" link (PAID courses only — always accessible)
 *   - "▶ Continue with my lesson" if localStorage progress exists
 *   - "▶ Start Learning" if no prior progress
 *   - "💳 Get Access" for unpaid users on paid courses
 *   - "⏳ Temporary Access: Xh Ym remaining" countdown when on a grace pass
 */

export interface AppLinksBarProps {
  /** Course/app identifier (e.g. 'learn-developer'). Used as the localStorage key prefix. */
  courseId: string;
  /** True when this app requires a payment to access full content. */
  isPaid: boolean;
  /** True when the current visitor already has access (paid, admin, or free course). */
  isUserPaid: boolean;
  /**
   * URL for the free-preview "Sample Lesson".
   * Shown for paid courses so prospective students can try before buying.
   */
  sampleUrl?: string;
  /**
   * Override the "Continue" destination.
   * When omitted the component reads `${courseId}_lastLesson` from localStorage,
   * falling back to `/modules/1/lesson/1`.
   */
  lastLesson?: string;
  /**
   * When the user is on a 24-hour grace pass, pass the expiry timestamp here.
   * The bar will show a live countdown instead of the normal action button.
   */
  graceExpiry?: Date | string | null;
}

const DEFAULT_LESSON = '/modules/1/lesson/1';

/** Format remaining milliseconds as "Xh Ym" */
function formatRemaining(ms: number): string {
  if (ms <= 0) return '0h 0m';
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

export default function AppLinksBar({
  courseId,
  isPaid,
  isUserPaid,
  sampleUrl,
  lastLesson: lastLessonProp,
  graceExpiry,
}: AppLinksBarProps) {
  const [continueUrl, setContinueUrl] = useState<string>(lastLessonProp ?? DEFAULT_LESSON);
  const [hasProgress, setHasProgress] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);

  // Hydrate continue URL and progress flag from localStorage after mount
  useEffect(() => {
    if (lastLessonProp) {
      setHasProgress(true);
      return;
    }
    try {
      const stored = window.localStorage.getItem(`${courseId}_lastLesson`);
      if (stored) {
        setContinueUrl(stored);
        setHasProgress(true);
      }
    } catch {
      // localStorage unavailable — keep default
    }
  }, [courseId, lastLessonProp]);

  // Live countdown for grace-pass users
  useEffect(() => {
    if (!graceExpiry) return;
    const expiry = new Date(graceExpiry).getTime();

    const tick = () => {
      const ms = expiry - Date.now();
      setRemainingMs(ms > 0 ? ms : 0);
    };
    tick(); // run immediately
    const id = setInterval(tick, 60_000); // update every minute
    return () => clearInterval(id);
  }, [graceExpiry]);

  const badge = isPaid ? (
    <span className="inline-flex items-center gap-1.5 bg-yellow-400 text-yellow-900 font-bold px-3 py-1 rounded-full text-xs shadow-sm">
      💎 PAID App
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 bg-green-400 text-green-900 font-bold px-3 py-1 rounded-full text-xs shadow-sm">
      ✨ FREE
    </span>
  );

  return (
    <div className="w-full bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm z-40">
      <div className="max-w-5xl mx-auto px-4 py-2.5 flex flex-wrap items-center gap-3">
        {/* Badge */}
        {badge}

        {/* Curriculum — smooth-scroll to the #curriculum anchor on this page */}
        <a
          href="#curriculum"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition"
        >
          📚 Curriculum
        </a>

        {/* Spacer */}
        <span className="flex-1" />

        {/* Grace-pass countdown — shown instead of all other CTAs */}
        {graceExpiry && remainingMs !== null && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-300 px-3 py-1.5 rounded-lg">
            ⏳ Temporary Access: {formatRemaining(remainingMs)} remaining. Waiting for payment confirmation.
          </span>
        )}

        {/* Sample Lesson — only for paid courses (always free to preview) */}
        {isPaid && sampleUrl && (
          <a
            href={sampleUrl}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition"
          >
            📖 Sample Lesson
          </a>
        )}

        {/* Action button — hidden when showing grace countdown */}
        {!graceExpiry && (
          (!isPaid || isUserPaid) ? (
            <a
              href={continueUrl}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 rounded-lg shadow transition"
            >
              {hasProgress ? '▶ Continue with my lesson' : '▶ Start Learning'}
            </a>
          ) : (
            <a
              href={`https://iiskills.in/register?courseId=${courseId}`}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-yellow-900 bg-yellow-400 hover:bg-yellow-300 px-4 py-1.5 rounded-lg shadow transition"
            >
              💳 Get Access
            </a>
          )
        )}
      </div>
    </div>
  );
}
