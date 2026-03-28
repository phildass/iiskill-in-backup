import { getLessonBySlug } from '@iiskills/content';
import { LessonViewer } from '@iiskills/ui';
import Link from 'next/link';

const COURSE_ID = 'learn-ai';
const SAMPLE_SLUG = 'introduction-to-ai-what-is-ai';

/**
 * Sample lesson — Artificial Intelligence
 *
 * Renders the first lesson WITHOUT an AccessGuard paywall so that any
 * visitor (logged-in or not) can preview the course content.
 *
 * This page intentionally bypasses access control. It is linked from the
 * "Sample Lesson" button on the main iiskills.in App Links Bar.
 */
export default function SampleLessonPage() {
  const lesson = getLessonBySlug(COURSE_ID, SAMPLE_SLUG);

  if (!lesson) {
    return (
      <main className="p-8">
        <Link href="/" className="text-primary hover:underline text-sm">
          ← Artificial Intelligence
        </Link>
        <p className="mt-4 text-gray-600">Sample lesson not available.</p>
      </main>
    );
  }

  return (
    <main>
      <div className="bg-neutral border-b px-8 py-3 flex items-center justify-between flex-wrap gap-4">
        <Link href="/" className="text-primary hover:underline text-sm">
          ← Artificial Intelligence
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
            FREE PREVIEW
          </span>
          <a
            href="https://iiskills.in/register"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Register for full access →
          </a>
        </div>
      </div>

      {/* No AccessGuard — sample content is always accessible */}
      <LessonViewer
        courseId={COURSE_ID}
        content={{
          title: lesson.title,
          body: lesson.content,
          videoUrl: lesson.videoUrl,
        }}
      />
    </main>
  );
}
