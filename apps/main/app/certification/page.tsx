import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Certification — iiskills',
  description:
    'Learn about the iiskills certification process, requirements, and how to earn your professional certificate.',
};

export default function CertificationPage() {
  const certificateNo = 'IIPS-2026-XXXX';
  const completionDate = new Date().toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-primary mb-6 text-center">
        Certification Information
      </h1>
      <p className="text-xl text-center text-charcoal mb-12">
        Earn recognized certifications that validate your skills
      </p>

      {/* Certificate Preview */}
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-primary mb-6 text-center">Certificate Preview</h2>
        <div className="max-w-4xl mx-auto bg-white border-8 border-double border-primary p-8 md:p-12 rounded-lg shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-2">
              Certificate of Completion
            </h2>
            <p className="text-lg text-accent font-semibold">
              Indian Institute of Professional Skills Development
            </p>
            <div className="mt-2 h-1 w-32 bg-accent mx-auto" />
          </div>

          <div className="text-center space-y-6 mb-8">
            <p className="text-xl text-charcoal">This certificate is awarded to</p>
            <div className="my-6">
              <p className="text-3xl md:text-4xl font-bold text-primary border-b-2 border-gray-300 pb-2 inline-block px-8">
                Your Name
              </p>
            </div>
            <p className="text-lg text-charcoal">For having successfully completed the</p>
            <div className="my-6">
              <p className="text-2xl md:text-3xl font-bold text-accent">Course Name</p>
            </div>
            <p className="text-base text-charcoal italic">
              Demonstrating dedication to professional development and mastery of essential skills
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mt-12 pt-8 border-t border-gray-300">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">Certificate No.</p>
              <p className="font-bold text-primary">{certificateNo}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">Date of Completion</p>
              <p className="font-bold text-primary">{completionDate}</p>
            </div>
          </div>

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
      </div>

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
    </main>
  );
}
