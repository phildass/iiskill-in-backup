'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useUser } from '@iiskills/hooks';

interface Certificate {
  id: string;
  certificate_no: string;
  app_id: string;
  course_name: string;
  user_name: string;
  score: number | null;
  issued_at: string;
}

const APP_EMOJI: Record<string, string> = {
  'learn-ai': '🤖',
  'learn-pr': '📣',
  'learn-management': '💼',
  'learn-developer': '💻',
  'learn-physics': '⚛️',
  'learn-math': '📐',
  'learn-chemistry': '🧪',
  'learn-geography': '🌍',
  'learn-apt': '🧠',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function CertificateCard({ cert }: { cert: Certificate }) {
  function handlePrint() {
    // Store selected cert in sessionStorage for the print view
    sessionStorage.setItem('print_certificate', JSON.stringify(cert));
    window.open(`/verify/${cert.certificate_no}?print=1`, '_blank');
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col gap-3 hover:shadow-md transition">
      <div className="flex items-center gap-3">
        <span className="text-4xl">{APP_EMOJI[cert.app_id] ?? '🎓'}</span>
        <div>
          <h3 className="font-bold text-lg text-gray-900">{cert.course_name}</h3>
          <p className="text-sm text-gray-500">Issued to: {cert.user_name}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
        <span>📅 {formatDate(cert.issued_at)}</span>
        {cert.score !== null && <span>🏆 Score: {cert.score}%</span>}
        <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">{cert.certificate_no}</span>
      </div>

      <div className="flex gap-2 mt-1">
        <a
          href={`/verify/${cert.certificate_no}`}
          className="flex-1 text-center py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 text-sm font-medium transition"
        >
          Verify
        </a>
        <button
          onClick={handlePrint}
          className="flex-1 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium transition"
        >
          Download PDF
        </button>
      </div>
    </div>
  );
}

export default function CertificatesPage() {
  const { user, loading } = useUser();
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');

  const fetchCerts = useCallback(async () => {
    setFetching(true);
    setError('');
    try {
      const res = await fetch('/api/certificates', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load certificates');
      const data = await res.json() as { certificates: Certificate[] };
      setCerts(data.certificates ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchCerts();
  }, [user, fetchCerts]);

  if (loading || fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🔐</div>
          <h1 className="text-2xl font-bold mb-2">Sign In Required</h1>
          <p className="text-gray-600 mb-6">Please sign in to view your certificates.</p>
          <a
            href="/login"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-1">🎓 My Certificates</h1>
          <p className="text-blue-100">Your earned certificates from iiskills.in courses</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-6 text-red-700">
            {error}
            <button onClick={fetchCerts} className="ml-3 underline text-sm">Retry</button>
          </div>
        )}

        {certs.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📋</div>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">No Certificates Yet</h2>
            <p className="text-gray-500 mb-6">
              Complete a course to earn your first certificate.
            </p>
            <Link
              href="/#courses"
              className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
            >
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-6">
            {certs.map((cert) => (
              <CertificateCard key={cert.id} cert={cert} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
