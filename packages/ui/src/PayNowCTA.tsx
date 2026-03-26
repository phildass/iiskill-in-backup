'use client';

import React, { useState } from 'react';
import type { AppId, UserPermissions } from '@iiskills/access';

export interface PayNowCTAProps {
  appId: AppId;
  user: UserPermissions;
}

/** Human-readable course names for display. */
const COURSE_LABELS: Record<AppId, string> = {
  'learn-ai': 'Learn AI',
  'learn-developer': 'Learn Developer',
  'learn-management': 'Learn Management',
  'learn-pr': 'Learn PR',
  'learn-apt': 'Learn Aptitude',
};

/**
 * PayNowCTA — rendered by AccessGuard when reason === 'PAYWALL_REQUIRED'.
 *
 * Clicking "Pay Now" calls the backend POST /api/payment/initiate on
 * iiskills.in, which generates a server-side HMAC-signed token and returns
 * the aienter.in redirect URL.  This keeps the token secret from the client
 * and prevents parameter tampering.
 */
export const PayNowCTA = ({ appId, user: _user }: PayNowCTAProps): React.ReactElement => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const courseLabel = COURSE_LABELS[appId] ?? appId;

  const handlePayNow = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('https://iiskills.in/api/payment/initiate', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appId,
          returnTo: typeof window !== 'undefined' ? window.location.href : undefined,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? `Request failed (${res.status})`);
      }

      const { redirectUrl } = (await res.json()) as { redirectUrl: string };
      window.location.href = redirectUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
      <div className="max-w-md space-y-6">
        <div className="w-16 h-16 rounded-full bg-yellow-100 mx-auto flex items-center justify-center">
          <span className="text-3xl" aria-hidden="true">🔒</span>
        </div>

        <h2 className="text-2xl font-bold text-gray-900">
          Unlock {courseLabel}
        </h2>

        <p className="text-gray-600 leading-relaxed">
          This is a paid course. Purchase access to unlock all lessons, projects,
          and assessments.
        </p>

        <button
          onClick={handlePayNow}
          disabled={loading}
          className="inline-block bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg
                     hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed
                     transition-colors focus:outline-none focus:ring-2
                     focus:ring-blue-600 focus:ring-offset-2"
        >
          {loading ? 'Redirecting…' : 'Pay Now →'}
        </button>

        {error && (
          <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </p>
        )}

        <p className="text-sm text-gray-500">
          If you have any issues, go to your dashboard and raise a ticket. We will
          revert as soon as possible.
        </p>
      </div>
    </div>
  );
};
