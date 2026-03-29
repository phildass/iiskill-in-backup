'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import PaymentAssuranceBox from '@/components/PaymentAssuranceBox';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const courseId = searchParams.get('courseId') ?? searchParams.get('appId') ?? '';
  const returnUrl = searchParams.get('returnUrl') ?? '/dashboard';

  const [errorMsg, setErrorMsg] = useState('');

  // Obtain the aienter.in URL from the server and navigate there instantly
  useEffect(() => {
    if (!courseId) {
      setErrorMsg('Missing courseId parameter.');
      return;
    }

    fetch('/api/checkout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, returnUrl }),
    })
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = `/login?returnUrl=${encodeURIComponent(
            `/checkout?courseId=${courseId}&returnUrl=${returnUrl}`,
          )}`;
          return;
        }
        if (!res.ok) {
          const data = await res.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error((data as { error?: string }).error ?? 'Failed to initiate checkout');
        }
        return res.json();
      })
      .then((data?: { url?: string }) => {
        if (data?.url) {
          window.location.href = data.url;
        }
      })
      .catch((err: Error) => {
        setErrorMsg(err.message);
      });
  }, [courseId, returnUrl]);

  if (errorMsg) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-red-200 p-10 max-w-md w-full text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-red-700 mb-2">Something went wrong</h1>
          <p className="text-gray-600 mb-6">{errorMsg}</p>
          <a
            href={returnUrl}
            className="inline-block bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-bold hover:bg-gray-200 transition"
          >
            Go Back
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-10 max-w-lg w-full text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Redirecting to Checkout…</h1>
        <p className="text-gray-500 mb-6">Preparing your secure payment session on aienter.in</p>
        <div className="flex justify-center mb-6">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
        <PaymentAssuranceBox />
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
