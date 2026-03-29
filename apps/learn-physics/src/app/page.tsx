import { AppLinksBar, Hero, Footer } from '@iiskills/ui';
import Link from 'next/link';

const FEATURES = [
  { emoji: '🔩', title: 'Classical Mechanics',  description: "Master Newton's laws, forces, motion, energy, and the foundations of physical analysis" },
  { emoji: '🌡️', title: 'Thermodynamics',       description: 'Understand heat, energy transfer, entropy, and the laws governing all physical processes' },
  { emoji: '⚡', title: 'Electromagnetism',     description: "Explore electric fields, magnetic forces, circuits, and Maxwell's equations" },
  { emoji: '🌊', title: 'Waves & Optics',       description: 'Study wave phenomena, sound, light, reflection, refraction, and optical systems' },
  { emoji: '⚛️', title: 'Quantum Physics',      description: 'Discover the bizarre world of quantum mechanics, uncertainty, and particle-wave duality' },
  { emoji: '🌌', title: 'Modern Physics',       description: 'Explore special relativity, nuclear physics, and the cutting edge of physical science' },
];

export default function Home() {
  return (
    <>
      {/* isPaid=false → free course; isUserPaid=true → everyone can access */}
      <AppLinksBar courseId="learn-physics" isPaid={false} isUserPaid={true} />
      <main className="min-h-screen">

        {/* ── Hero ────────────────────────────────────────────── */}
        <Hero appId="learn-physics" noOverlay className="h-[70vh] md:h-[80vh] lg:h-[90vh]">
          <div className="text-white">
            <div className="mb-4">
              <span className="inline-flex items-center gap-2 bg-green-400 text-green-900 font-bold px-5 py-2 rounded-full text-base shadow-lg">
                ✨ FREE Course
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-3">
              Understand How the Universe Works
            </h1>
            <p className="text-lg sm:text-xl leading-relaxed font-normal mb-4">
              From classical mechanics to quantum physics — build deep, intuitive understanding of the physical world.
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
      <Footer appId="learn-physics" />
    </>
  );
}
