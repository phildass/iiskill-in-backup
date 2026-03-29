import { AppLinksBar, Hero, Footer } from '@iiskills/ui';
import Link from 'next/link';

const FEATURES = [
  { emoji: '🔢', title: 'Core Algebra & Geometry',   description: 'Master essential algebra, geometric principles, and trigonometry with visual learning tools and interactive exercises' },
  { emoji: '📐', title: 'Problem Solving Mastery',   description: 'Develop analytical thinking, logical reasoning, and strategic problem-solving techniques applicable beyond mathematics' },
  { emoji: '∞',  title: 'Calculus & Analysis',       description: 'Explore limits, derivatives, integrals, and the foundations of mathematical analysis and change' },
  { emoji: '📊', title: 'Statistics & Probability',  description: 'Learn data analysis, statistical inference, probability theory, and data-driven decision making' },
  { emoji: '🎲', title: 'Discrete Mathematics',      description: 'Study logic, set theory, combinatorics, and the mathematical foundations of computer science' },
  { emoji: '🧮', title: 'Applied Mathematics',       description: 'Connect mathematical concepts to real-world scenarios in engineering, finance, science, and technology' },
];

export default function Home() {
  return (
    <>
      {/* isPaid=false → free course; isUserPaid=true → everyone can access */}
      <AppLinksBar courseId="learn-math" isPaid={false} isUserPaid={true} />
      <main className="min-h-screen">

        {/* ── Hero ────────────────────────────────────────────── */}
        <Hero appId="learn-math" noOverlay className="h-[70vh] md:h-[80vh] lg:h-[90vh]">
          <div className="text-white">
            <div className="mb-4">
              <span className="inline-flex items-center gap-2 bg-green-400 text-green-900 font-bold px-5 py-2 rounded-full text-base shadow-lg">
                ✨ FREE Course
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-3">
              Unlock the Language of Logic
            </h1>
            <p className="text-lg sm:text-xl leading-relaxed font-normal mb-4">
              Master mathematics from foundational arithmetic to advanced calculus. The Architect&apos;s Path awaits.
            </p>
          </div>
        </Hero>

        {/* ── CTA ─────────────────────────────────────────────── */}
        <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-10 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-lg mb-6 opacity-90">
              Completely free — start learning today, no payment required.
            </p>
            <Link
              href="/curriculum"
              className="inline-block bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg font-bold hover:bg-white hover:text-indigo-600 transition-all duration-200 text-base sm:text-lg"
            >
              ▶ Enter
            </Link>
          </div>
        </section>

        {/* ── Curriculum / Features ───────────────────────────── */}
        <section id="curriculum" className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-12">
              What You&apos;ll Master
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {FEATURES.map((f) => (
                <div key={f.title} className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow duration-200 border border-gray-100">
                  <div className="text-4xl mb-4">{f.emoji}</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>
      <Footer appId="learn-math" />
    </>
  );
}
