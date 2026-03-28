'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@iiskills/hooks';
import { CertificateDocument, type CertificateDocumentProps } from './CertificateDocument';

interface ApiCertificate {
  id: string;
  certificate_no: string;
  app_id: string;
  course_name: string;
  user_name: string;
  score: number | null;
  issued_at: string;
}

/** Sample certificate shown when the user is not yet logged-in or has no certificate. */
const SAMPLE: CertificateDocumentProps = {
  userName: 'Your Name',
  courseName: 'Course Name',
  certificateNo: 'IISK-2026-SAMPLE',
  issuedAt: new Date().toISOString(),
  score: null,
};

/**
 * CertificateLive — client component that shows a *real* issued certificate
 * for the authenticated user (latest one), falling back to a styled preview.
 *
 * Rendered inside the server-side /certification page; does NOT duplicate
 * the certificate markup (that lives in CertificateDocument).
 */
export function CertificateLive() {
  const { user, loading } = useUser();
  const [cert, setCert] = useState<ApiCertificate | null>(null);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    setFetching(true);

    fetch('/api/certificates', { credentials: 'include' })
      .then((res) => (res.ok ? (res.json() as Promise<{ certificates: ApiCertificate[] }>) : null))
      .then((data) => {
        if (!cancelled && data?.certificates?.length) {
          // Show the most recently issued certificate
          setCert(data.certificates[0]);
        }
      })
      .catch((err: unknown) => {
        console.error('[CertificateLive] Failed to fetch certificates:', err);
        /* silently degrade to preview */
      })
      .finally(() => { if (!cancelled) setFetching(false); });

    return () => { cancelled = true; };
  }, [user]);

  const isReal = !!cert;

  const docProps: CertificateDocumentProps = isReal
    ? {
        userName: cert.user_name,
        courseName: cert.course_name,
        certificateNo: cert.certificate_no,
        issuedAt: cert.issued_at,
        score: cert.score,
      }
    : SAMPLE;

  return (
    <div className="mb-12">
      {/* Section heading */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
        <h2 className="text-3xl font-bold text-primary text-center">
          {isReal ? 'Your Certificate' : 'Certificate Preview'}
        </h2>
        {isReal && (
          <span className="inline-flex items-center gap-1.5 bg-green-100 text-green-800 text-xs font-bold px-3 py-1.5 rounded-full border border-green-200">
            ✅ Issued by iiskills
          </span>
        )}
        {!isReal && !loading && !fetching && user && (
          <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full border border-blue-200">
            Sample — complete a course to earn yours
          </span>
        )}
      </div>

      {/* Loading skeleton */}
      {(loading || fetching) && (
        <div className="max-w-4xl mx-auto bg-white border-8 border-double border-gray-200 p-8 md:p-12 rounded-lg shadow-2xl animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-4" />
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto mb-8" />
          <div className="space-y-4">
            <div className="h-10 bg-gray-200 rounded w-2/3 mx-auto" />
            <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto" />
            <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto" />
          </div>
        </div>
      )}

      {/* Certificate */}
      {!loading && !fetching && (
        <>
          <CertificateDocument {...docProps} />

          {isReal ? (
            /* Actions for a real certificate */
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              <Link
                href={`/verify/${cert!.certificate_no}`}
                className="inline-block bg-primary text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition text-sm"
              >
                Verify Certificate
              </Link>
              <a
                href={`/verify/${cert!.certificate_no}?print=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-white border border-primary text-primary px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-50 transition text-sm"
              >
                Download PDF
              </a>
              <Link
                href="/certificates"
                className="inline-block bg-white border border-gray-300 text-gray-700 px-6 py-2.5 rounded-lg font-semibold hover:bg-gray-50 transition text-sm"
              >
                All My Certificates
              </Link>
            </div>
          ) : (
            /* Call-to-action for preview */
            <p className="text-center text-sm text-gray-500 mt-4">
              {user
                ? 'No certificate yet — complete a course assessment to earn yours.'
                : <>
                    <Link href="/login" className="text-primary hover:underline font-medium">Sign in</Link>
                    {' '}to view your issued certificate here.
                  </>
              }
            </p>
          )}
        </>
      )}
    </div>
  );
}
