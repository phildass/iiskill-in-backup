'use client';

import { useState } from 'react';
import { useUser } from '@iiskills/hooks';

/**
 * Canonical course data for the App Links Bar.
 *
 * - id:          course/app identifier (matches subdomain slug)
 * - name:        display name ("Learn X" format — must match endbackup)
 * - free:        true = no payment required for any logged-in user
 * - appUrl:      root URL of the course's subdomain app
 * - curriculum:  URL of the full lesson listing
 * - sampleUrl:   URL of the free-preview sample lesson (always accessible,
 *                no AccessGuard paywall on the destination page)
 */
export const APP_LINKS_DATA = [
  {
    id: 'learn-ai',
    name: 'Learn AI',
    emoji: '🤖',
    free: false,
    appUrl: 'https://learn-ai.iiskills.in',
    curriculum: 'https://learn-ai.iiskills.in',           // home page IS the lesson list
    sampleUrl: 'https://learn-ai.iiskills.in/sample',
  },
  {
    id: 'learn-developer',
    name: 'Learn Developer',
    emoji: '💻',
    free: false,
    appUrl: 'https://learn-developer.iiskills.in',
    curriculum: 'https://learn-developer.iiskills.in/curriculum',
    sampleUrl: 'https://learn-developer.iiskills.in/sample',
  },
  {
    id: 'learn-management',
    name: 'Learn Management',
    emoji: '💼',
    free: false,
    appUrl: 'https://learn-management.iiskills.in',
    curriculum: 'https://learn-management.iiskills.in/curriculum',
    sampleUrl: 'https://learn-management.iiskills.in/sample',
  },
  {
    id: 'learn-pr',
    name: 'Learn PR',
    emoji: '📣',
    free: false,
    appUrl: 'https://learn-pr.iiskills.in',
    curriculum: 'https://learn-pr.iiskills.in/curriculum',
    sampleUrl: 'https://learn-pr.iiskills.in/sample',
  },
  {
    id: 'learn-physics',
    name: 'Learn Physics',
    emoji: '⚛️',
    free: true,
    appUrl: 'https://learn-physics.iiskills.in',
    curriculum: 'https://learn-physics.iiskills.in/curriculum',
    sampleUrl: 'https://learn-physics.iiskills.in/sample',
  },
  {
    id: 'learn-math',
    name: 'Learn Math',
    emoji: '📐',
    free: true,
    appUrl: 'https://learn-math.iiskills.in',
    curriculum: 'https://learn-math.iiskills.in/curriculum',
    sampleUrl: 'https://learn-math.iiskills.in/sample',
  },
  {
    id: 'learn-chemistry',
    name: 'Learn Chemistry',
    emoji: '🧪',
    free: true,
    appUrl: 'https://learn-chemistry.iiskills.in',
    curriculum: 'https://learn-chemistry.iiskills.in/curriculum',
    sampleUrl: 'https://learn-chemistry.iiskills.in/sample',
  },
  {
    id: 'learn-geography',
    name: 'Learn Geography',
    emoji: '🌍',
    free: true,
    appUrl: 'https://learn-geography.iiskills.in',
    curriculum: 'https://learn-geography.iiskills.in/curriculum',
    sampleUrl: 'https://learn-geography.iiskills.in/sample',
  },
  {
    id: 'learn-apt',
    name: 'Learn Aptitude',
    emoji: '🧠',
    free: true,
    appUrl: 'https://learn-apt.iiskills.in',
    curriculum: 'https://learn-apt.iiskills.in',           // no curriculum page yet
    sampleUrl: 'https://learn-apt.iiskills.in',            // no lesson data yet
  },
] as const;

type Course = typeof APP_LINKS_DATA[number];

/** Smart "Continue" button: routes based on auth + entitlement state. */
function ContinueButton({ course }: { course: Course }) {
  const { user, loading } = useUser();
  const [paying, setPaying] = useState(false);

  async function handleClick() {
    // Not signed in → redirect to login
    if (!user) {
      window.location.href = `https://iiskills.in/login?returnTo=${encodeURIComponent(course.appUrl)}`;
      return;
    }

    // Free course → go straight to the course app
    if (course.free) {
      window.location.href = course.appUrl;
      return;
    }

    // Paid course: check entitlement
    const isAdmin = user.role === 'ADMIN';
    const hasEntitlement =
      isAdmin ||
      (user.role === 'STUDENT' && user.entitledCourses.includes(course.id));

    if (hasEntitlement) {
      window.location.href = course.appUrl;
      return;
    }

    // No entitlement → initiate payment
    setPaying(true);
    try {
      const res = await fetch('/api/payment/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          appId: course.id,
          returnTo: course.appUrl,
        }),
      });
      if (res.ok) {
        const { redirectUrl } = await res.json();
        window.location.href = redirectUrl;
      } else {
        // Fallback: go to login/register
        window.location.href = `https://iiskills.in/register`;
      }
    } catch {
      window.location.href = `https://iiskills.in/register`;
    } finally {
      setPaying(false);
    }
  }

  const label = loading
    ? '…'
    : !user
    ? 'Login to Start'
    : course.free
    ? 'Continue Learning'
    : user.role === 'ADMIN' || (user.role === 'STUDENT' && user.entitledCourses.includes(course.id))
    ? 'Continue Learning'
    : 'Unlock Course';

  return (
    <button
      onClick={handleClick}
      disabled={paying || loading}
      className="px-3 py-1.5 rounded-md text-xs font-semibold bg-primary text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-wait transition-colors whitespace-nowrap"
    >
      {paying ? 'Redirecting…' : label}
    </button>
  );
}

/** "Pay Now" button — only shown for paid courses. */
function PayNowButton({ course }: { course: Course }) {
  const { user } = useUser();
  const [paying, setPaying] = useState(false);

  async function handleClick() {
    if (!user) {
      window.location.href = `https://iiskills.in/register`;
      return;
    }
    setPaying(true);
    try {
      const res = await fetch('/api/payment/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          appId: course.id,
          returnTo: course.appUrl,
        }),
      });
      if (res.ok) {
        const { redirectUrl } = await res.json();
        window.location.href = redirectUrl;
      } else {
        window.location.href = `https://iiskills.in/register`;
      }
    } catch {
      window.location.href = `https://iiskills.in/register`;
    } finally {
      setPaying(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={paying}
      className="px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500 text-white hover:bg-amber-600 disabled:opacity-50 disabled:cursor-wait transition-colors whitespace-nowrap"
    >
      {paying ? 'Redirecting…' : 'Pay Now'}
    </button>
  );
}

/**
 * AppLinksBar — placed above the hero on the main iiskills.in home page.
 *
 * Renders a compact table of all courses with per-course action buttons:
 *  - PAID / FREE badge
 *  - Curriculum    → full lesson listing on the course subdomain
 *  - Sample Lesson → first lesson, no paywall (always accessible)
 *  - Pay Now       → payment flow (paid courses only)
 *  - Continue      → smart routing based on auth + entitlement
 */
export default function AppLinksBar() {
  return (
    <section
      className="bg-white border-b border-gray-200 py-4 px-4 overflow-x-auto"
      aria-label="Course quick-access bar"
    >
      <div className="max-w-7xl mx-auto">
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
          Courses — Quick Access
        </h2>

        {/* Desktop table layout */}
        <div className="hidden md:block">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                <th className="pb-2 pr-4 font-medium">Course</th>
                <th className="pb-2 pr-4 font-medium">Pricing</th>
                <th className="pb-2 pr-4 font-medium">Curriculum</th>
                <th className="pb-2 pr-4 font-medium">Sample</th>
                <th className="pb-2 pr-4 font-medium">Pay</th>
                <th className="pb-2 font-medium">Continue</th>
              </tr>
            </thead>
            <tbody>
              {APP_LINKS_DATA.map((course) => (
                <tr key={course.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="py-2 pr-4">
                    <span className="font-semibold text-gray-900">
                      {course.emoji} {course.name}
                    </span>
                  </td>
                  <td className="py-2 pr-4">
                    {course.free ? (
                      <span className="inline-flex items-center text-xs font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-800 border border-green-200">
                        FREE
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        PAID
                      </span>
                    )}
                  </td>
                  <td className="py-2 pr-4">
                    <a
                      href={course.curriculum}
                      className="text-xs font-medium text-primary hover:underline whitespace-nowrap"
                    >
                      View Curriculum
                    </a>
                  </td>
                  <td className="py-2 pr-4">
                    <a
                      href={course.sampleUrl}
                      className="text-xs font-medium text-gray-700 hover:text-primary hover:underline whitespace-nowrap"
                    >
                      Sample Lesson →
                    </a>
                  </td>
                  <td className="py-2 pr-4">
                    {!course.free && <PayNowButton course={course} />}
                  </td>
                  <td className="py-2">
                    <ContinueButton course={course} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile card layout */}
        <div className="md:hidden space-y-3">
          {APP_LINKS_DATA.map((course) => (
            <div
              key={course.id}
              className="border border-gray-200 rounded-lg p-3 bg-white flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-gray-900">
                  {course.emoji} {course.name}
                </span>
                {course.free ? (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-800 border border-green-200">
                    FREE
                  </span>
                ) : (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    PAID
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <a
                  href={course.curriculum}
                  className="px-3 py-1.5 rounded-md text-xs font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Curriculum
                </a>
                <a
                  href={course.sampleUrl}
                  className="px-3 py-1.5 rounded-md text-xs font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Sample Lesson
                </a>
                {!course.free && <PayNowButton course={course} />}
                <ContinueButton course={course} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
