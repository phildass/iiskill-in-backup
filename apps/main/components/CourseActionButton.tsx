import { getCourseAccess } from '@/lib/access-control';
import Link from 'next/link';

interface Props {
  /** Full course slug, e.g. "learn-ai" — matches the id in courses.data.ts */
  courseId: string;
}

/**
 * CourseActionButton — async Server Component.
 *
 * Renders one of two CTAs on a paid course card:
 *  - "ENTER COURSE" (green)  — user already has paid access or is an admin
 *  - "PAY NOW & START" (blue) — user needs to register/pay first
 */
export default async function CourseActionButton({ courseId }: Props) {
  const { isPaid, isAdmin } = await getCourseAccess(courseId);

  if (isPaid || isAdmin) {
    return (
      <Link
        href={`https://${courseId}.iiskills.in/dashboard`}
        className="px-6 py-2 bg-green-600 text-white rounded-md text-sm font-bold hover:bg-green-700 transition-colors"
      >
        ENTER COURSE
      </Link>
    );
  }

  return (
    <Link
      href={`/register?courseId=${courseId}`}
      className="px-6 py-2 bg-blue-600 text-white rounded-md text-sm font-bold hover:bg-blue-700 transition-colors"
    >
      PAY NOW &amp; START
    </Link>
  );
}
