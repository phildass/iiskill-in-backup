'use client';

import { useEffect } from 'react';
import Link from 'next/link';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Error boundary for the /dashboard segment.
 * Catches exceptions in dashboard pages and shows a recovery UI.
 */
export default function DashboardError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('[dashboard error boundary]', error);
  }, [error]);

  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="text-5xl mb-4">⚠️</div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard error</h1>
      <p className="text-gray-600 text-sm mb-6">
        Something went wrong loading this dashboard page. Please try again.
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
          href="/dashboard"
          className="bg-gray-100 text-gray-800 px-6 py-2.5 rounded-lg font-semibold hover:bg-gray-200 transition text-sm"
        >
          ← Dashboard
        </Link>
      </div>
    </div>
  );
}
