'use client';

import { useUser } from '@iiskills/hooks';

/**
 * GuestBanner — non-intrusive registration nudge shown only to unauthenticated
 * visitors on free-course curriculum and lesson pages.
 *
 * Renders nothing while auth state is loading, and nothing once the user is
 * signed in — so registered users never see it.
 */
export function GuestBanner() {
  const { user, loading } = useUser();

  if (loading || user) return null;

  return (
    <div
      className="w-full bg-blue-50 border-b border-blue-100 px-4 py-2.5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-sm text-blue-800"
      role="note"
      aria-label="Guest mode notice"
    >
      <span>👤 Browsing as Guest.</span>
      <a
        href="https://iiskills.in/register"
        className="font-semibold underline hover:text-blue-900 whitespace-nowrap"
      >
        Register for Free
      </a>
      <span>to save your progress and earn a Certificate.</span>
    </div>
  );
}
