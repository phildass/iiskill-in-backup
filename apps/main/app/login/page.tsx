'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '../lib/supabase';

const GOOGLE_ICON = (
  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const ADVISORY_TEXT = (
  <p>
    We request you to use your <strong>real name</strong> if you wish to take certification
    courses. Though we have Google sign-in, we suggest you{' '}
    <Link href="/register" className="font-bold underline">
      register here
    </Link>{' '}
    for a more streamlined experience.
  </p>
);

type LoginMode = 'password' | 'pin' | 'google';

/** Only allow same-origin relative paths to prevent open-redirect */
function safeNext(raw: string | null): string {
  if (
    !raw ||
    !raw.startsWith('/') ||
    raw.startsWith('//') ||
    raw.includes('http') ||
    /[\r\n\t]/.test(raw)
  ) {
    return '/dashboard';
  }
  return raw;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNext(searchParams.get('next'));

  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<LoginMode>('password');

  // Password mode
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Magic PIN mode
  const [pinEmail, setPinEmail] = useState('');
  const [pin, setPin] = useState('');
  const [pinSent, setPinSent] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Auth guard: redirect if already signed in
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace(nextPath);
      } else {
        setChecking(false);
      }
    });
  }, [router, nextPath]);

  // Show success message from registration
  useEffect(() => {
    const fromReg = sessionStorage.getItem('registrationSuccess');
    if (fromReg) {
      setSuccess('Registration successful! You can now sign in with your credentials.');
      sessionStorage.removeItem('registrationSuccess');
    }
  }, []);

  function switchMode(m: LoginMode) {
    setMode(m);
    setError('');
    setSuccess('');
    setPinSent(false);
  }

  // ── Password login ────────────────────────────────────────────────────────
  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (err) {
      if (err.message.includes('Invalid login credentials')) {
        setError('Invalid email or password. Please try again.');
      } else if (err.message.includes('Email not confirmed')) {
        setError('Please confirm your email address before signing in.');
      } else {
        setError(err.message);
      }
      return;
    }
    setSuccess('Login successful! Redirecting…');
    setTimeout(() => router.push(nextPath), 800);
  }

  // ── Magic PIN — step 1: send OTP ─────────────────────────────────────────
  async function handleSendPin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithOtp({
      email: pinEmail,
      options: { shouldCreateUser: false },
    });
    setLoading(false);
    if (err) {
      if (/rate.?limit/i.test(err.message)) {
        setError('Too many requests. Please wait a few minutes and try again.');
      } else if (err.message.toLowerCase().includes('user not found') || err.message.includes('no user found')) {
        setError('No account found with this email. Please register first.');
      } else {
        setError(err.message);
      }
      return;
    }
    setPinSent(true);
    setSuccess('A 6-digit PIN has been sent to your email. Enter it below.');
  }

  // ── Magic PIN — step 2: verify OTP ──────────────────────────────────────
  async function handleVerifyPin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    const supabase = createClient();
    const { error: err } = await supabase.auth.verifyOtp({
      email: pinEmail,
      token: pin.trim(),
      type: 'email',
    });
    setLoading(false);
    if (err) {
      setError('Invalid or expired PIN. Please try again.');
      return;
    }
    setSuccess('PIN verified! Redirecting…');
    setTimeout(() => router.push(nextPath), 800);
  }

  // ── Google OAuth ─────────────────────────────────────────────────────────
  async function handleGoogle() {
    setGoogleLoading(true);
    setError('');
    const supabase = createClient();
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://iiskills.in';
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });
    if (err) {
      setError(err.message);
      setGoogleLoading(false);
    }
  }

  if (checking) return null;

  const inputClass =
    'w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition text-sm';

  const tabBase =
    'flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-150 focus:outline-none';
  const tabActive = 'bg-primary text-white shadow';
  const tabInactive = 'text-gray-600 hover:text-gray-900 hover:bg-gray-100';

  return (
    <div className="min-h-screen bg-neutral py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md">

        {/* ── Advisory banner ───────────────────────────────────── */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mb-6 text-sm text-blue-800">
          <p className="font-semibold mb-1">📝 A note from iiskills</p>
          {ADVISORY_TEXT}
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-primary px-8 py-6">
            <h1 className="text-2xl font-bold text-white text-center">Sign In to iiskills</h1>
            <p className="text-blue-100 text-sm text-center mt-1">
              Access all iiskills courses with one account
            </p>
          </div>

          <div className="px-8 py-8 space-y-5">
            {/* Alerts */}
            {success && (
              <div className="flex gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
                <span className="text-green-600 mt-0.5">✓</span>
                <p className="text-sm text-green-700">{success}</p>
              </div>
            )}
            {error && (
              <div className="flex gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                <span className="text-red-500 mt-0.5">⚠</span>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* ── Mode tabs ──────────────────────────────────────── */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => switchMode('password')}
                className={`${tabBase} ${mode === 'password' ? tabActive : tabInactive}`}
              >
                🔑 Password
              </button>
              <button
                type="button"
                onClick={() => switchMode('pin')}
                className={`${tabBase} ${mode === 'pin' ? tabActive : tabInactive}`}
              >
                📧 Magic PIN
              </button>
              <button
                type="button"
                onClick={() => switchMode('google')}
                className={`${tabBase} ${mode === 'google' ? tabActive : tabInactive}`}
              >
                Google
              </button>
            </div>

            {/* ── Password mode ─────────────────────────────────── */}
            {mode === 'password' && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="login-email" className="block text-sm font-semibold text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="login-password" className="block text-sm font-semibold text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={inputClass}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? 'Signing In…' : 'Sign In with Password'}
                </button>
              </form>
            )}

            {/* ── Magic PIN mode ────────────────────────────────── */}
            {mode === 'pin' && !pinSent && (
              <form onSubmit={handleSendPin} className="space-y-4" noValidate>
                <p className="text-sm text-gray-600">
                  Enter your email and we&apos;ll send a <strong>6-digit PIN</strong> for instant
                  access — no password needed.
                </p>
                <div>
                  <label htmlFor="pin-email" className="block text-sm font-semibold text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="pin-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={pinEmail}
                    onChange={(e) => setPinEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? 'Sending PIN…' : 'Send Me a 6-Digit PIN'}
                </button>
              </form>
            )}

            {mode === 'pin' && pinSent && (
              <form onSubmit={handleVerifyPin} className="space-y-4" noValidate>
                <p className="text-sm text-gray-600">
                  Check your inbox for a 6-digit PIN sent to{' '}
                  <strong>{pinEmail}</strong>. Enter it below.
                </p>
                <div>
                  <label htmlFor="pin-code" className="block text-sm font-semibold text-gray-700 mb-1">
                    6-Digit PIN
                  </label>
                  <input
                    id="pin-code"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    autoComplete="one-time-code"
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className={`${inputClass} tracking-[0.5em] text-center text-xl font-bold`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || pin.length !== 6}
                  className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? 'Verifying…' : 'Verify PIN & Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => { setPinSent(false); setPin(''); setError(''); setSuccess(''); }}
                  className="w-full text-sm text-primary hover:underline"
                >
                  ← Resend PIN to a different email
                </button>
              </form>
            )}

            {/* ── Google mode ───────────────────────────────────── */}
            {mode === 'google' && (
              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
                  <p className="font-semibold mb-1">💡 Recommendation</p>
                  {ADVISORY_TEXT}
                </div>
                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={googleLoading}
                  className="w-full flex items-center justify-center py-3 px-4 border border-gray-300 rounded-lg bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {GOOGLE_ICON}
                  {googleLoading ? 'Redirecting to Google…' : 'Continue with Google'}
                </button>
              </div>
            )}

            {/* ── Footer ────────────────────────────────────────── */}
            <p className="text-center text-sm text-gray-600 pt-2">
              Don&apos;t have an account?{' '}
              <Link
                href={nextPath !== '/dashboard' ? `/register?next=${encodeURIComponent(nextPath)}` : '/register'}
                className="font-semibold text-primary hover:underline"
              >
                Register now
              </Link>
            </p>

            <div className="bg-blue-50 rounded-lg px-4 py-3">
              <p className="text-xs text-blue-800">
                <strong>✓ Universal Login:</strong> Sign in once to access all iiskills learning modules.
              </p>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          <Link href="/" className="hover:text-primary transition-colors">← Back to iiskills</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
