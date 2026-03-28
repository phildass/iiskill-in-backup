'use client';

import { useEffect } from 'react';
import Link from 'next/link';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Route-segment error boundary for the main app.
 * Catches unhandled client-side exceptions in any route under this layout
 * and shows a friendly recovery page instead of a blank "Application error".
 */
export default function ErrorPage({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('[iiskills error boundary]', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-neutral flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-200 p-8 text-center">
        <div className="text-5xl mb-4">⚠️</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h1>
        <p className="text-gray-600 text-sm mb-6">
          An unexpected error occurred. This has been logged. Please try again or return home.
        </p>
        {process.env.NODE_ENV !== 'production' && error?.message && (
          <pre className="text-left text-xs bg-gray-50 border border-gray-200 rounded-lg p-3 mb-6 overflow-x-auto text-red-700 whitespace-pre-wrap break-words">
            {error.message}
          </pre>
        )}
        <div className="flex gap-3 justify-center flex-wrap">
          <button
            onClick={reset}
            className="bg-primary text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition text-sm"
          >
            Try again
          </button>
          <Link
            href="/"
            className="bg-gray-100 text-gray-800 px-6 py-2.5 rounded-lg font-semibold hover:bg-gray-200 transition text-sm"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
