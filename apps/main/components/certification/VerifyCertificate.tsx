'use client';

import { useState } from 'react';

interface VerifiedCertificate {
  certificate_no: string;
  course_name: string;
  user_name: string;
  score: number | null;
  issued_at: string;
  app_id: string;
}

interface ApiResponse {
  valid: boolean;
  certificate?: VerifiedCertificate;
  error?: string;
}

/**
 * VerifyCertificate
 *
 * Public-facing certificate lookup widget.  Calls the server-side
 * /api/certificates/verify/[certificateNo] endpoint which uses the
 * SUPABASE_SERVICE_ROLE_KEY to bypass RLS — no Supabase anon client
 * required here, so this works for any visitor without being signed in.
 *
 * Lookup key: certificate_no (e.g. "IISK-2026-AB12CD")
 */
export default function VerifyCertificate() {
  const [certNo, setCertNo] = useState('');
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = certNo.trim();
    if (!trimmed) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(
        `/api/certificates/verify/${encodeURIComponent(trimmed)}`,
        { cache: 'no-store' },
      );
      const data: ApiResponse = await res.json();
      setResult(data);
    } catch {
      setResult({ valid: false, error: 'Network error — please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white rounded-2xl shadow-xl border border-gray-100">
      <h2 className="text-2xl font-bold text-center mb-2">Verify Your Certificate</h2>
      <p className="text-center text-gray-500 text-sm mb-6">
        Enter the certificate number printed on your iiskills certificate (e.g.&nbsp;
        <span className="font-mono">IISK-2026-AB12CD</span>).
      </p>

      <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="IISK-2026-XXXXXX"
          className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono text-sm"
          value={certNo}
          onChange={(e) => setCertNo(e.target.value)}
          aria-label="Certificate number"
        />
        <button
          type="submit"
          disabled={loading || !certNo.trim()}
          className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {loading ? 'Verifying…' : 'Verify'}
        </button>
      </form>

      {result && (
        <div className="mt-8 p-6 rounded-xl border-2 transition-all">
          {!result.valid ? (
            <div className="text-center text-red-500 font-medium">
              ❌ Certificate not found. Please check the number and try again.
            </div>
          ) : (
            <div className="text-center">
              <div className="inline-block px-4 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold mb-4 border border-green-200">
                ✅ VERIFIED AUTHENTIC
              </div>
              <h3 className="text-xl font-bold text-gray-900">
                {result.certificate!.course_name}
              </h3>
              <p className="text-gray-600 mt-2">
                Issued to:{' '}
                <span className="font-semibold">{result.certificate!.user_name}</span>
              </p>
              <p className="text-sm text-gray-400 mt-1">
                Issue Date:{' '}
                {new Date(result.certificate!.issued_at).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              {result.certificate!.score !== null && (
                <p className="text-sm text-gray-500 mt-1">
                  Score: <span className="font-semibold">{result.certificate!.score}%</span>
                </p>
              )}
              <p className="text-xs text-gray-400 mt-3 font-mono">
                {result.certificate!.certificate_no}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
