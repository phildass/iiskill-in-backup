import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'All Courses — iiskills',
  description:
    'Browse all iiskills professional courses — Learn AI, Learn Developer, Learn Management, Learn PR, Learn Physics, Learn Math, Learn Chemistry, Learn Geography, and Learn Aptitude.',
};

/**
 * LIVE_COURSES — all deployed apps.
 * Names match the endbackup reference: "Learn <Subject>" (exact capitalisation).
 * URL slugs match deploy-all.sh / healthcheck-routes.json.
 */
export const LIVE_COURSES = [
  {
    id: 'learn-ai',
    name: 'Learn AI',
    emoji: '🤖',
    tagline: 'Machine Learning, Deep Learning & Modern AI',
    url: 'https://learn-ai.iiskills.in',
    free: false,
    color: 'from-purple-600 to-indigo-700',
  },
  {
    id: 'learn-developer',
    name: 'Learn Developer',
    emoji: '💻',
    tagline: 'HTML, CSS, JavaScript, React & Full-Stack',
    url: 'https://learn-developer.iiskills.in',
    free: false,
    color: 'from-blue-600 to-cyan-700',
  },
  {
    id: 'learn-management',
    name: 'Learn Management',
    emoji: '💼',
    tagline: 'Leadership, Strategy & Operations',
    url: 'https://learn-management.iiskills.in',
    free: false,
    color: 'from-slate-700 to-gray-800',
  },
  {
    id: 'learn-pr',
    name: 'Learn PR',
    emoji: '📣',
    tagline: 'Communication, Branding & Media',
    url: 'https://learn-pr.iiskills.in',
    free: false,
    color: 'from-pink-600 to-rose-700',
  },
  {
    id: 'learn-physics',
    name: 'Learn Physics',
    emoji: '⚛️',
    tagline: 'Classical, Modern & Applied Physics',
    url: 'https://learn-physics.iiskills.in',
    free: true,
    color: 'from-orange-500 to-amber-600',
  },
  {
    id: 'learn-math',
    name: 'Learn Math',
    emoji: '📐',
    tagline: 'Algebra, Calculus, Statistics & Beyond',
    url: 'https://learn-math.iiskills.in',
    free: true,
    color: 'from-green-600 to-emerald-700',
  },
  {
    id: 'learn-chemistry',
    name: 'Learn Chemistry',
    emoji: '🧪',
    tagline: 'Organic, Inorganic & Physical Chemistry',
    url: 'https://learn-chemistry.iiskills.in',
    free: true,
    color: 'from-teal-600 to-cyan-700',
  },
  {
    id: 'learn-geography',
    name: 'Learn Geography',
    emoji: '🌍',
    tagline: 'Physical, Human & Political Geography',
    url: 'https://learn-geography.iiskills.in',
    free: true,
    color: 'from-lime-600 to-green-700',
  },
  {
    id: 'learn-apt',
    name: 'Learn Aptitude',
    emoji: '🧠',
    tagline: 'Quantitative, Logical & Verbal Skills',
    url: 'https://learn-apt.iiskills.in',
    free: true,
    color: 'from-violet-600 to-purple-700',
  },
] as const;

/** Upcoming courses — rendered as "Coming Soon", no link. */
const UPCOMING_COURSES = [
  { id: 'learn-english',  name: 'Learn English',  emoji: '📖', tagline: 'Grammar, Writing & Communication Skills' },
  { id: 'learn-finance',  name: 'Learn Finance',  emoji: '💰', tagline: 'Accounting, Investing & Financial Planning' },
  { id: 'learn-history',  name: 'Learn History',  emoji: '🏛️', tagline: 'World History, Civilisations & Events' },
  { id: 'learn-biology',  name: 'Learn Biology',  emoji: '🧬', tagline: 'Cell Biology, Genetics & Ecosystems' },
];

export default function CoursesPage() {
  const freeCourses = LIVE_COURSES.filter((c) => c.free);
  const paidCourses = LIVE_COURSES.filter((c) => !c.free);

  return (
    <main className="min-h-screen bg-neutral">

      {/* Hero */}
      <header className="bg-primary text-white py-16 px-8 text-center">
        <h1 className="text-4xl font-bold mb-3">All Courses</h1>
        <p className="text-blue-100 text-lg max-w-2xl mx-auto">
          {LIVE_COURSES.length} professional courses across science, technology, management, and
          communication. 5 free, 4 paid — start learning today.
        </p>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-12">

        {/* Free Courses */}
        <section className="mb-14">
          <div className="flex items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-1.5 bg-green-100 text-green-800 text-sm font-bold px-4 py-1.5 rounded-full border border-green-200">
              🆓 Free Courses
            </span>
            <span className="text-gray-500 text-sm">— No payment required. Just register and learn.</span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {freeCourses.map((course) => (
              <a
                key={course.id}
                href={course.url}
                className="group bg-white rounded-2xl shadow-md hover:shadow-xl border border-gray-100 overflow-hidden transition-all duration-200"
              >
                <div className={`bg-gradient-to-r ${course.color} p-6 text-white`}>
                  <div className="text-4xl mb-2">{course.emoji}</div>
                  <h3 className="text-xl font-bold">{course.name}</h3>
                  <p className="text-white/80 text-sm mt-1">{course.tagline}</p>
                </div>
                <div className="px-6 py-4 flex items-center justify-between">
                  <span className="text-xs font-bold text-green-700 bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
                    FREE
                  </span>
                  <span className="text-primary text-sm font-semibold group-hover:translate-x-1 transition-transform">
                    Start Learning →
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Paid Courses */}
        <section className="mb-14">
          <div className="flex items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-800 text-sm font-bold px-4 py-1.5 rounded-full border border-blue-200">
              💎 Professional Courses
            </span>
            <span className="text-gray-500 text-sm">— Paid. Certificate-eligible.</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {paidCourses.map((course) => (
              <a
                key={course.id}
                href={course.url}
                className="group bg-white rounded-2xl shadow-md hover:shadow-xl border border-gray-100 overflow-hidden transition-all duration-200"
              >
                <div className={`bg-gradient-to-r ${course.color} p-6 text-white`}>
                  <div className="text-4xl mb-2">{course.emoji}</div>
                  <h3 className="text-xl font-bold">{course.name}</h3>
                  <p className="text-white/80 text-sm mt-1">{course.tagline}</p>
                </div>
                <div className="px-6 py-4 flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                    PAID + CERTIFICATE
                  </span>
                  <span className="text-primary text-sm font-semibold group-hover:translate-x-1 transition-transform">
                    View Course →
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Coming Soon */}
        <section className="mb-14">
          <div className="flex items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 text-sm font-bold px-4 py-1.5 rounded-full border border-amber-200">
              🚀 Coming Soon
            </span>
            <span className="text-gray-500 text-sm">— More courses in development.</span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {UPCOMING_COURSES.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-2xl shadow-sm border border-dashed border-gray-300 overflow-hidden opacity-70 cursor-default"
                aria-label={`${course.name} — coming soon`}
              >
                <div className="bg-gradient-to-r from-gray-400 to-gray-500 p-6 text-white">
                  <div className="text-4xl mb-2">{course.emoji}</div>
                  <h3 className="text-xl font-bold">{course.name}</h3>
                  <p className="text-white/80 text-sm mt-1">{course.tagline}</p>
                </div>
                <div className="px-6 py-4 flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                    COMING SOON
                  </span>
                  <Link
                    href="/skilling"
                    className="text-gray-500 text-sm hover:text-primary hover:underline transition-colors"
                    title="Join the newsletter to be notified"
                  >
                    Get notified →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="bg-gradient-to-r from-primary to-accent text-white rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-3">Start Your Learning Journey</h2>
          <p className="text-blue-100 mb-6 max-w-xl mx-auto">
            Create a free account to track your progress, earn certificates, and access all free
            courses instantly.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link
              href="/register"
              className="inline-block bg-white text-primary px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
            >
              Register Free
            </Link>
            <Link
              href="/certification"
              className="inline-block bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-primary transition"
            >
              About Certification
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
