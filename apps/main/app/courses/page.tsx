import type { Metadata } from 'next';
import Link from 'next/link';
import { LIVE_COURSES, UPCOMING_COURSES } from './courses.data';
import CourseActionButton from '@/components/CourseActionButton';
import ComingSoonButton from '@/components/courses/ComingSoonButton';

export const metadata: Metadata = {
  title: 'All Courses — iiskills',
  description:
    'Browse all iiskills professional courses — Learn AI, Learn Developer, Learn Management, Learn PR, Learn Physics, Learn Math, Learn Chemistry, Learn Geography, and Learn Aptitude.',
};

export default function CoursesPage() {
  const freeCourses = LIVE_COURSES.filter((c) => c.free);
  const paidCourses = LIVE_COURSES.filter((c) => !c.free);

  return (
    <main className="min-h-screen bg-neutral">

      {/* Hero */}
      <header className="bg-primary text-white py-16 px-8 text-center">
        <h1 className="text-4xl font-bold mb-3">All Courses</h1>
        <p className="text-blue-100 text-lg max-w-2xl mx-auto">
          {LIVE_COURSES.length} professional courses live now — 5 free, 4 paid. 50+ more in
          development.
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
            <span className="text-gray-500 text-sm">— 50+ courses in development. Available over the coming months.</span>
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
