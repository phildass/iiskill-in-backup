import type { Metadata } from 'next';
import Link from 'next/link';
import { CertificateLive } from './CertificateLive';
import VerifyCertificate from '@/components/certification/VerifyCertificate';

export const metadata: Metadata = {
  title: 'Certification — iiskills',
  description:
    'Learn about the iiskills certification process, requirements, and how to earn your professional certificate.',
};

const BENEFITS = [
  {
    icon: '🏢',
    title: 'Industry Recognised',
    desc: 'Gain credentials respected by top tech companies and employers.',
  },
  {
    icon: '🇮🇳',
    title: 'Viksit Bharat Aligned',
    desc: 'Skilling every Indian for a global digital economy.',
  },
  {
    icon: '🔍',
    title: 'QR Verifiable',
    desc: 'Instant verification via QR code on your digital certificate.',
  },
];

export default function CertificationPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* ── Hero heading ─────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-primary mb-4 text-center">
          Certification Excellence
        </h1>
        <p className="text-xl text-center text-gray-600 italic mb-12">
          Validating skills, empowering futures.
        </p>

        {/* ── Benefits grid ──────────────────────────────────────── */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {BENEFITS.map((item) => (
            <div
              key={item.title}
              className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm text-center"
            >
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="text-xl font-bold mb-2">{item.title}</h3>
              <p className="text-gray-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* ── Verify section ─────────────────────────────────────── */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
            🔎 Verify a Certificate
          </h2>
          <VerifyCertificate />
        </div>

        {/* ── Dynamically generated certificate ──────────────────── */}
        <CertificateLive />

        {/* Requirements */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-accent mb-4">📋 Certification Requirements</h2>
          <div className="space-y-4">
            {[
              { n: 1, color: 'bg-primary', title: 'Complete the Course', body: 'Finish all modules and learning materials in your enrolled course.' },
              { n: 2, color: 'bg-primary', title: 'Take the Assessment', body: 'Complete the comprehensive assessment test for your course.' },
              { n: 3, color: 'bg-accent', title: 'Score Minimum 50%', body: 'Achieve at least 50% marks to qualify for certification.' },
              { n: 4, color: 'bg-accent', title: 'Receive Your Certificate', body: 'Get your digital certificate immediately upon passing.' },
            ].map((step) => (
              <div key={step.n} className="flex items-start">
                <div className={`flex-shrink-0 w-8 h-8 ${step.color} text-white rounded-full flex items-center justify-center font-bold mr-4`}>
                  {step.n}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-charcoal">{step.title}</h3>
                  <p className="text-gray-600">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Over Certificates */}
        <div className="bg-gradient-to-r from-primary to-accent text-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold mb-4">💡 Skills Matter More Than Certificates</h2>
          <p className="text-lg mb-4">
            While we&apos;re proud to offer certification,{' '}
            <strong>the real value lies in the skills you master</strong>.
          </p>
          <p className="mb-4">
            Our testing process is designed to ensure genuine mastery of the subject matter, not
            just memorization. We want you to:
          </p>
          <ul className="list-disc ml-6 space-y-2">
            <li>Truly understand the concepts and techniques</li>
            <li>Be able to apply your learning in real-world situations</li>
            <li>Gain confidence in your abilities</li>
            <li>Build skills that will advance your career</li>
          </ul>
          <p className="mt-4 font-semibold">
            The certificate validates your achievement, but your enhanced capabilities are what
            truly matter.
          </p>
        </div>

        {/* Testing Process */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-accent mb-4">🎯 Testing Process</h2>
          <p className="text-charcoal mb-4">
            Our assessments are carefully designed to test your understanding and practical
            application of course material:
          </p>
          <ul className="space-y-3">
            {[
              ['Comprehensive Coverage', 'Questions span all key topics in the course'],
              ['Multiple Question Types', 'Multiple choice, scenario-based, and practical questions'],
              ['Fair Time Limits', 'Adequate time to demonstrate your knowledge'],
              ['Immediate Results', 'Know your score and certification status instantly'],
              ['Retake Options', "Can retake the test if you don't pass on first attempt"],
            ].map(([title, body]) => (
              <li key={title} className="flex items-start">
                <span className="text-primary mr-2">✓</span>
                <span><strong>{title}:</strong> {body}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <div className="text-center bg-gradient-to-r from-accent to-primary text-white rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold mb-4">Ready to Get Certified?</h2>
          <p className="text-lg mb-6">Browse our courses and start your learning journey today!</p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link
              href="/courses"
              className="inline-block bg-white text-primary px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
            >
              Explore Courses
            </Link>
            <Link
              href="/certificates"
              className="inline-block bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-primary transition"
            >
              View My Certificates
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
