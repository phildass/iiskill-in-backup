import { getLessonBySlug } from '@iiskills/content';
import { LessonViewer, GuestBanner } from '@iiskills/ui';
import Link from 'next/link';

const COURSE_ID = 'learn-math';

interface LessonPageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Individual lesson page for Mathematics.
 *
 * Free course — no paywall. Content is accessible to all visitors.
 * GuestBanner provides a non-intrusive registration nudge.
 */
export default async function LessonPage({ params }: LessonPageProps) {
  const { slug } = await params;
  const lesson = getLessonBySlug(COURSE_ID, slug);

  if (!lesson) {
    return (
      <main className="p-8">
        <Link href="/" className="text-primary hover:underline text-sm">← Back to Mathematics</Link>
        <p className="mt-4 text-charcoal">Lesson not found.</p>
      </main>
    );
  }

  return (
    <main>
      <div className="bg-neutral border-b px-8 py-3">
        <Link href="/" className="text-primary hover:underline text-sm">
          ← Mathematics
        </Link>
      </div>

      <GuestBanner />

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
