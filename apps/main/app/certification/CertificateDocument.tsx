/**
 * CertificateDocument — reusable presentational certificate component.
 *
 * Renders a fully-designed certificate of completion.  Accepts real
 * certificate data (from the DB) or sample/preview data.  No client hooks —
 * this component is safe to render from both Server and Client components.
 */

export interface CertificateDocumentProps {
  userName: string;
  courseName: string;
  certificateNo: string;
  /** ISO date string or any Date-parseable value */
  issuedAt: string;
  score?: number | null;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function CertificateDocument({
  userName,
  courseName,
  certificateNo,
  issuedAt,
  score,
}: CertificateDocumentProps) {
  return (
    <div className="max-w-4xl mx-auto bg-white border-8 border-double border-primary p-8 md:p-12 rounded-lg shadow-2xl">

      {/* Header */}
      <div className="text-center mb-8">
        {/* iiskills logo */}
        <img
          src="/images/iiskills-logo.png"
          alt="iiskills"
          className="h-16 mx-auto mb-4"
        />
        <h2 className="text-3xl md:text-4xl font-bold text-primary mb-2">
          Certificate of Completion
        </h2>
        <p className="text-lg text-accent font-semibold">
          Indian Institute of Professional Skills Development
        </p>
        <div className="mt-2 h-1 w-32 bg-accent mx-auto" />
      </div>

      {/* Body */}
      <div className="text-center space-y-6 mb-8">
        <p className="text-xl text-charcoal">This certificate is awarded to</p>

        <div className="my-6">
          <p className="text-3xl md:text-4xl font-bold text-primary border-b-2 border-gray-300 pb-2 inline-block px-8">
            {userName}
          </p>
        </div>

        <p className="text-lg text-charcoal">For having successfully completed the</p>

        <div className="my-6">
          <p className="text-2xl md:text-3xl font-bold text-accent">{courseName}</p>
        </div>

        {score != null && (
          <p className="text-base text-charcoal font-semibold">
            with a score of {score}%
          </p>
        )}

        <p className="text-base text-charcoal italic">
          Demonstrating dedication to professional development and mastery of essential skills
        </p>
      </div>

      {/* Footer details */}
      <div className="grid md:grid-cols-2 gap-8 mt-12 pt-8 border-t border-gray-300">
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">Certificate No.</p>
          <p className="font-bold text-primary font-mono">{certificateNo}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">Date of Completion</p>
          <p className="font-bold text-primary">{formatDate(issuedAt)}</p>
        </div>
      </div>

      {/* Signature */}
      <div className="mt-12 text-center">
        <div className="inline-block">
          <div className="border-t-2 border-gray-400 pt-2 px-8">
            <p className="font-bold text-lg text-charcoal">Pradhyot Kumar</p>
            <p className="text-sm text-gray-600">Director</p>
            <p className="text-sm text-gray-600">
              Indian Institute of Professional Skills Development
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
