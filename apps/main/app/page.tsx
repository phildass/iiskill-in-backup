'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { Hero } from '@iiskills/ui';

const freeCourses = [
  {
    name: 'Learn Physics',
    tagline: 'Master forces, energy & the universe',
    image: '/images/iiskills-main3.jpg',
    url: 'https://learn-physics.iiskills.in',
  },
  {
    name: 'Learn Math',
    tagline: 'Build strong problem-solving foundations',
    image: '/images/iiskills-main4.jpg',
    url: 'https://learn-math.iiskills.in',
  },
  {
    name: 'Learn Chemistry',
    tagline: 'Explore reactions, elements & bonds',
    image: '/images/iiskills-main5.jpg',
    url: 'https://learn-chemistry.iiskills.in',
  },
  {
    name: 'Learn Geography',
    tagline: 'Discover our world, its lands & people',
    image: '/images/iiskills-main6.jpg',
    url: 'https://learn-geography.iiskills.in',
  },
  {
    name: 'Learn Aptitude',
    tagline: 'Sharpen your competitive exam skills',
    image: '/images/iiskills-main7.jpg',
    url: 'https://learn-apt.iiskills.in',
  },
];

const paidCourses = [
  {
    name: 'Learn PR',
    tagline: 'Excel in public relations & communications',
    image: '/images/iiskills-main8.jpg',
    url: 'https://learn-pr.iiskills.in',
  },
  {
    name: 'Learn AI',
    tagline: 'Build AI-powered apps & solutions',
    image: '/images/iiskills-main1.jpg',
    url: 'https://learn-ai.iiskills.in',
  },
  {
    name: 'Learn Management',
    tagline: 'Lead teams and drive business results',
    image: '/images/iiskills-main2.jpg',
    url: 'https://learn-management.iiskills.in',
  },
  {
    name: 'Learn Developer',
    tagline: 'Code full-stack web applications',
    image: '/images/iiskills-main9.jpg',
    url: 'https://learn-developer.iiskills.in',
  },
];

export default function HomePage() {
  const [randomImage1, setRandomImage1] = useState('');
  const [randomImage2, setRandomImage2] = useState('');

  useEffect(() => {
    const pool = [
      'cover-main-hero.jpg',
      'main-hero.jpg',
      'iiskills-main1.jpg',
      'iiskills-main2.jpg',
    ];
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setRandomImage1(shuffled[0]);
    setRandomImage2(shuffled[1] ?? shuffled[0]);
  }, []);

  return (
    <main>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <Hero appId="main" className="h-[70vh] md:h-[80vh] lg:h-[90vh]" noOverlay>
        <div className="text-center text-blue-600 space-y-6 max-w-5xl mx-auto mt-4">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight drop-shadow-lg">
            Democratizing Education for Every Indian
          </h1>
          <p className="text-lg sm:text-xl lg:text-2xl leading-relaxed max-w-4xl mx-auto px-4 drop-shadow-md mt-16">
            Affordable professional skills • No barriers • Accessible online • Contributing to
            Viksit Bharat
          </p>
          <p className="text-base sm:text-lg lg:text-xl max-w-3xl mx-auto px-4 drop-shadow-md">
            9 Courses Available | 5 Free | 4 Paid
          </p>
        </div>
      </Hero>

      {/* ── CTA Buttons ──────────────────────────────────────── */}
      <section className="py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center flex-wrap">
            <a
              href="https://iiskills.in/register"
              className="inline-block bg-white text-blue-600 border-2 border-blue-600 px-8 py-4 rounded-lg font-bold shadow-lg hover:bg-blue-50 hover:shadow-xl transition-all duration-200 text-center text-base sm:text-lg min-w-[240px]"
            >
              Register
            </a>
            <a
              href="https://iiskills.in/login"
              className="inline-block bg-blue-600 text-white px-8 py-4 rounded-lg font-bold hover:bg-blue-700 transition-all duration-200 text-center text-base sm:text-lg min-w-[240px] shadow-lg"
            >
              Login
            </a>
            <Link
              href="#courses"
              className="inline-block bg-purple-600 text-white px-8 py-4 rounded-lg font-bold hover:bg-purple-700 transition-all duration-200 text-center text-base sm:text-lg min-w-[240px] shadow-lg"
            >
              📱 Browse All Courses
            </Link>
          </div>
        </div>
      </section>

      {/* ── Free Courses ─────────────────────────────────────── */}
      <section
        id="courses"
        className="py-20 bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
          <div className="absolute top-10 left-10 w-32 h-32 bg-green-400 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-40 h-40 bg-emerald-400 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block mb-4">
              <span className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wide shadow-lg">
                🎉 100% Free • No Credit Card Required
              </span>
            </div>
            <h2 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 mb-6">
              Launch Your Learning Journey Today!
            </h2>
            <p className="text-2xl text-gray-700 max-w-3xl mx-auto font-medium">
              Start with{' '}
              <span className="text-green-600 font-bold">5 completely free courses</span> and build
              the foundation for your future success
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
            {freeCourses.map((course) => (
              <a
                key={course.name}
                href={course.url}
                className="bg-white rounded-2xl shadow-xl border-2 border-green-200 relative overflow-hidden flex flex-col hover:shadow-2xl transition-shadow duration-200"
              >
                <div className="relative h-48 w-full overflow-hidden rounded-t-2xl">
                  <Image
                    src={course.image}
                    alt={`${course.tagline} – ${course.name}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute top-3 right-3 z-10">
                    <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                      ✨ FREE
                    </span>
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{course.name}</h3>
                  <p className="text-gray-500 text-sm flex-1">{course.tagline}</p>
                </div>
              </a>
            ))}
          </div>

          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 text-center shadow-2xl">
            <p className="text-white text-xl md:text-2xl font-bold mb-4">
              🚀 Join <span className="text-yellow-300">thousands of learners</span> starting their
              journey with zero investment!
            </p>
            <p className="text-green-100 text-lg">
              No hidden costs • Lifetime access • Learn at your own pace
            </p>
          </div>
        </div>
      </section>

      {/* ── Random Image Accent 1 ────────────────────────────── */}
      {randomImage1 && (
        <section className="relative h-[400px] md:h-[500px] overflow-hidden">
          <Image
            src={`/images/${randomImage1}`}
            alt="iiskills.in Learning Platform"
            fill
            className="object-cover"
            sizes="100vw"
          />
        </section>
      )}

      {/* ── Paid Courses ─────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
          <div className="absolute top-20 right-10 w-40 h-40 bg-amber-400 rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-10 w-32 h-32 bg-orange-400 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block mb-4">
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wide shadow-lg animate-pulse">
                ⭐ Premium Collection
              </span>
            </div>
            <h2 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-orange-600 to-yellow-600 mb-6">
              Unlock Professional Mastery
            </h2>
            <p className="text-2xl text-gray-700 max-w-3xl mx-auto font-medium mb-6">
              Advance your career with{' '}
              <span className="text-orange-600 font-bold">4 expert-level courses</span> designed
              for industry success
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {paidCourses.map((course) => (
              <a
                key={course.name}
                href={course.url}
                className="bg-white rounded-2xl shadow-xl border-2 border-amber-200 relative overflow-hidden flex flex-col hover:shadow-2xl transition-shadow duration-200"
              >
                <div className="relative h-44 w-full overflow-hidden rounded-t-2xl">
                  <Image
                    src={course.image}
                    alt={`${course.tagline} – ${course.name}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute top-3 right-3 z-10">
                    <span className="bg-gradient-to-br from-yellow-400 via-amber-500 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                      ⭐ PRO
                    </span>
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{course.name}</h3>
                  <p className="text-gray-500 text-sm mb-4 flex-1">{course.tagline}</p>
                  <div className="space-y-1 text-xs text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <span className="text-green-500">✓</span>
                      <span>Expert-level content</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-green-500">✓</span>
                      <span>Lifetime access</span>
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>

          <div className="text-center bg-gradient-to-r from-orange-600 to-amber-600 rounded-2xl p-10 shadow-2xl">
            <h3 className="text-white text-3xl md:text-4xl font-extrabold mb-4">
              🎯 Ready to Level Up Your Career?
            </h3>
            <p className="text-orange-100 text-xl mb-6 max-w-2xl mx-auto">
              Join thousands of professionals advancing their skills with our premium courses
            </p>
            <a
              href="https://iiskills.in/register"
              className="inline-block bg-white text-orange-600 px-10 py-4 rounded-xl font-bold text-xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
            >
              Get Started Today
            </a>
          </div>
        </div>
      </section>

      {/* ── Random Image Accent 2 ────────────────────────────── */}
      {randomImage2 && (
        <section className="relative h-[400px] md:h-[500px] overflow-hidden">
          <Image
            src={`/images/${randomImage2}`}
            alt="iiskills.in Professional Development"
            fill
            className="object-cover"
            sizes="100vw"
          />
        </section>
      )}

      {/* ── Viksit Bharat Vision ─────────────────────────────── */}
      <section className="py-16 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              🌟 Our Vision for Viksit Bharat
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold mb-4">🎯 Our Mission</h3>
              <p className="leading-relaxed mb-4">
                To empower every Indian with professional skills and technology-led learning
                platforms that enable career growth and personal development.
              </p>
              <p className="leading-relaxed">
                We believe in democratizing education by making it affordable and accessible online
                — contributing to Viksit Bharat.
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-700 text-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold mb-4">🚀 Our Approach</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <span>✅</span>
                  <span>Structured, bite-sized lessons for busy learners</span>
                </li>
                <li className="flex items-start gap-2">
                  <span>✅</span>
                  <span>5 free courses — zero investment to get started</span>
                </li>
                <li className="flex items-start gap-2">
                  <span>✅</span>
                  <span>Certificate of completion for eligible learners</span>
                </li>
                <li className="flex items-start gap-2">
                  <span>✅</span>
                  <span>Available 24/7, on any device</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="border-t border-slate-200 bg-white py-8 px-8 text-center text-sm text-charcoal/50">
        <p className="mb-2">
          If you have any issues, go to your dashboard and raise a ticket, or email us at{' '}
          <a
            href="mailto:support@iiskills.in"
            className="text-blue-600 hover:underline"
          >
            support@iiskills.in
          </a>
          . We will revert as soon as possible.
        </p>
        <p className="mb-2 flex items-center justify-center gap-3 flex-wrap">
          <a
            href="https://iiskills.in"
            className="hover:text-blue-600 transition-colors"
            rel="noopener noreferrer"
            target="_blank"
          >
            iiskills.in
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://aienter.in"
            className="hover:text-blue-600 transition-colors"
            rel="noopener noreferrer"
          >
            aienter.in
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://www.linkedin.com/company/iiskills"
            className="hover:text-blue-600 transition-colors"
            rel="noopener noreferrer"
            target="_blank"
          >
            LinkedIn
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://twitter.com/iiskills_in"
            className="hover:text-blue-600 transition-colors"
            rel="noopener noreferrer"
            target="_blank"
          >
            Twitter / X
          </a>
        </p>
        <p>
          <Link href="/terms" className="hover:text-accent transition-colors">
            Terms &amp; Conditions
          </Link>
          {' · '}
          <span>&copy; {new Date().getFullYear()} iiskills. All rights reserved.</span>
        </p>
      </footer>
    </main>
  );
}
