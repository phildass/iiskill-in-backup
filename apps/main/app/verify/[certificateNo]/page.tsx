'use client';

import { useEffect, useState, use, useCallback } from 'react';
import Link from 'next/link';

interface CertificateData {
  certificate_no: string;
  course_name: string;
  user_name: string;
  score: number | null;
  issued_at: string;
  app_id: string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function VerifyPage({
  params,
}: {
  params: Promise<{ certificateNo: string }>;
}) {
  const { certificateNo } = use(params);
  const [status, setStatus] = useState<'loading' | 'valid' | 'invalid'>('loading');
  const [cert, setCert] = useState<CertificateData | null>(null);
  const [error, setError] = useState('');

  const verify = useCallback(async () => {
    setStatus('loading');
    try {
      const res = await fetch(`/api/certificates/verify/${encodeURIComponent(certificateNo)}`);
      if (res.status === 404) {
        setStatus('invalid');
        setError('Certificate not found. Please check the certificate number and try again.');
        return;
      }
      if (!res.ok) throw new Error('Verification service unavailable');
      const data = await res.json() as { valid: boolean; certificate?: CertificateData };
      if (data.valid && data.certificate) {
        setCert(data.certificate);
        setStatus('valid');
      } else {
        setStatus('invalid');
        setError('This certificate could not be verified.');
      }
    } catch (err) {
      setStatus('invalid');
      setError(err instanceof Error ? err.message : 'Verification failed');
    }
  }, [certificateNo]);

  useEffect(() => {
    verify();
  }, [verify]);

  function handlePrint() {
    window.print();
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Verifying certificate…</p>
        </div>
      </div>
    );
  }

  if (status === 'invalid') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-red-200 p-10 max-w-md w-full text-center">
          <div className="text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-red-700 mb-2">Certificate Not Valid</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <p className="text-xs text-gray-400 font-mono mb-6">{certificateNo}</p>
          <Link href="/" className="inline-block bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-bold hover:bg-gray-200 transition">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Screen view */}
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 print:hidden">
        <div className="bg-white rounded-2xl shadow-xl border border-green-200 p-10 max-w-lg w-full text-center">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-2xl font-bold text-green-700 mb-1">Verified Certificate</h1>
          <p className="text-gray-500 text-sm mb-6">This certificate is authentic and issued by iiskills</p>

          <div className="bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6 mb-6 text-left space-y-2">
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wider">Recipient</span>
              <p className="font-bold text-lg text-gray-900">{cert?.user_name}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wider">Course</span>
              <p className="font-semibold text-gray-800">{cert?.course_name}</p>
            </div>
            {cert?.score !== null && (
              <div>
                <span className="text-xs text-gray-500 uppercase tracking-wider">Score</span>
                <p className="font-semibold text-gray-800">{cert?.score}%</p>
              </div>
            )}
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wider">Date Issued</span>
              <p className="text-gray-700">{cert ? formatDate(cert.issued_at) : ''}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wider">Certificate No.</span>
              <p className="font-mono text-sm text-gray-600">{cert?.certificate_no}</p>
            </div>
          </div>

          <button
            onClick={handlePrint}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition"
          >
            Download / Print PDF
          </button>
        </div>
      </div>

      {/* Print-only certificate */}
      <div className="hidden print:block">
        <style>{`
          @page { size: A4 landscape; margin: 0; }
          body { margin: 0; font-family: Georgia, serif; }
        `}</style>
        <div
          style={{
            width: '100%',
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #1e3a8a 0%, #7c3aed 100%)',
            color: 'white',
            padding: '40px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              background: 'white',
              color: '#111',
              borderRadius: '16px',
              padding: '60px 80px',
              maxWidth: '700px',
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 4px 32px rgba(0,0,0,0.2)',
            }}
          >
            <img
              src="/images/iiskills-logo.png"
              alt="iiskills"
              style={{ height: '64px', margin: '0 auto 16px', display: 'block' }}
            />
            <p style={{ fontSize: '14px', color: '#6b7280', letterSpacing: '4px', textTransform: 'uppercase', marginBottom: '8px' }}>
              iiskills
            </p>
            <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e3a8a', margin: '0 0 8px' }}>
              Certificate of Completion
            </h1>
            <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '32px' }}>
              This is to certify that
            </p>
            <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e3a8a', margin: '0 0 8px' }}>
              {cert?.user_name}
            </h2>
            <p style={{ fontSize: '16px', color: '#374151', marginBottom: '32px' }}>
              has successfully completed the course
            </p>
            <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#7c3aed', margin: '0 0 32px', fontStyle: 'italic' }}>
              {cert?.course_name}
            </h3>
            {cert?.score !== null && (
              <p style={{ fontSize: '16px', color: '#374151', marginBottom: '16px' }}>
                with a score of <strong>{cert?.score}%</strong>
              </p>
            )}
            <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>
              Issued on {cert ? formatDate(cert.issued_at) : ''}
            </p>
            <p style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'monospace', marginTop: '24px' }}>
              Certificate No: {cert?.certificate_no}
            </p>
            <p style={{ fontSize: '11px', color: '#9ca3af', marginTop: '8px' }}>
              Verify at: https://iiskills.in/verify/{cert?.certificate_no}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
