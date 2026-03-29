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
}

const DEFAULT_LESSON = '/modules/1/lesson/1';

export default function AppLinksBar({
  courseId,
  isPaid,
  isUserPaid,
  sampleUrl,
  lastLesson: lastLessonProp,
}: AppLinksBarProps) {
  const [continueUrl, setContinueUrl] = useState<string>(lastLessonProp ?? DEFAULT_LESSON);
  const [hasProgress, setHasProgress] = useState(false);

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

        {/* Sample Lesson — only for paid courses (always free to preview) */}
        {isPaid && sampleUrl && (
          <a
            href={sampleUrl}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition"
          >
            📖 Sample Lesson
          </a>
        )}

        {/* Action button */}
        {(!isPaid || isUserPaid) ? (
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
        )}
      </div>
    </div>
  );
}
