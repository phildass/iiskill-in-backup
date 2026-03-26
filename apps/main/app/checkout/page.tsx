'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

interface CheckoutData {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  courseName: string;
  userEmail: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { email: string };
  theme: { color: string };
  handler: () => void;
  modal: { ondismiss: () => void };
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => { open(): void };
  }
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const appId = searchParams.get('appId') ?? '';
  const returnUrl = searchParams.get('returnUrl') ?? '/dashboard';

  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'success' | 'cancelled' | 'error'>('idle');
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Create Razorpay order
  useEffect(() => {
    if (!appId) {
      setStatus('error');
      setErrorMsg('Missing appId parameter.');
      return;
    }

    setStatus('loading');
    fetch('/api/checkout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appId, returnUrl }),
    })
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = `/login?returnUrl=${encodeURIComponent(`/checkout?appId=${appId}&returnUrl=${returnUrl}`)}`;
          return;
        }
        if (!res.ok) {
          const data = await res.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error((data as { error?: string }).error ?? 'Failed to create order');
        }
        return res.json();
      })
      .then((data: CheckoutData) => {
        if (data) {
          setCheckoutData(data);
          setStatus('ready');
        }
      })
      .catch((err: Error) => {
        setStatus('error');
        setErrorMsg(err.message);
      });
  }, [appId, returnUrl]);

  function openRazorpay() {
    if (!checkoutData) return;

    const options: RazorpayOptions = {
      key: checkoutData.keyId,
      amount: checkoutData.amount,
      currency: checkoutData.currency,
      name: 'iiskills.in',
      description: checkoutData.courseName,
      order_id: checkoutData.orderId,
      prefill: { email: checkoutData.userEmail },
      theme: { color: '#2563eb' },
      handler: () => {
        // Payment successful — the webhook will grant the entitlement
        setStatus('success');
      },
      modal: {
        ondismiss: () => {
          setStatus('cancelled');
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  }

  // Auto-open Razorpay when ready — only depends on status transitioning to 'ready'
  useEffect(() => {
    if (status === 'ready' && checkoutData && window.Razorpay) {
      openRazorpay();
    }
    // openRazorpay reads checkoutData and setStatus which are stable within a render cycle;
    // we intentionally only re-run when status changes to 'ready' to avoid double-open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, checkoutData]);

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-green-200 p-10 max-w-md w-full text-center">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-2xl font-bold text-green-700 mb-2">Payment Successful!</h1>
          <p className="text-gray-600 mb-6">
            Your access to <strong>{checkoutData?.courseName}</strong> is being activated. This may take a moment.
          </p>
          <a
            href={returnUrl}
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
          >
            Continue Learning →
          </a>
        </div>
      </div>
    );
  }

  if (status === 'cancelled') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-10 max-w-md w-full text-center">
          <div className="text-6xl mb-4">↩️</div>
          <h1 className="text-2xl font-bold text-gray-700 mb-2">Payment Cancelled</h1>
          <p className="text-gray-600 mb-6">No charge was made. You can try again anytime.</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => { setStatus('ready'); openRazorpay(); }}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
            >
              Try Again
            </button>
            <a
              href={returnUrl}
              className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-bold hover:bg-gray-200 transition"
            >
              Go Back
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-red-200 p-10 max-w-md w-full text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-red-700 mb-2">Something went wrong</h1>
          <p className="text-gray-600 mb-6">{errorMsg || 'Unable to initialise checkout. Please try again.'}</p>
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
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-10 max-w-md w-full text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          {checkoutData ? checkoutData.courseName : 'Preparing Checkout…'}
        </h1>
        <p className="text-gray-500 mb-6">
          {status === 'loading'
            ? 'Creating your secure payment session…'
            : 'Opening payment window…'}
        </p>
        <div className="flex justify-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
        {status === 'ready' && checkoutData && (
          <button
            onClick={openRazorpay}
            className="mt-6 bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
          >
            Pay ₹{(checkoutData.amount / 100).toFixed(0)} →
          </button>
        )}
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
