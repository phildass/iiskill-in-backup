import { getCourseAccess } from '@/lib/access-control';
import Link from 'next/link';

interface Props {
  /** Full course slug, e.g. "learn-ai" — matches the id in courses.data.ts */
  courseId: string;
}

/**
 * CourseActionButton — async Server Component.
 *
 * Renders one of three CTAs on a paid course card:
 *  - "ENTER COURSE" (green)  — user has paid access or is an admin
 *  - "⏳ TEMP ACCESS" (amber) — user is on a 24-hour grace pass
 *  - "PAY NOW & START" (blue) — user needs to register/pay first
 */
export default async function CourseActionButton({ courseId }: Props) {
  const { isPaid, isAdmin, graceExpiry } = await getCourseAccess(courseId);

  if (isAdmin || (isPaid && !graceExpiry)) {
    return (
      <Link
        href={`https://${courseId}.iiskills.in/dashboard`}
        className="px-6 py-2 bg-green-600 text-white rounded-md text-sm font-bold hover:bg-green-700 transition-colors"
      >
        ENTER COURSE
      </Link>
    );
  }

  if (isPaid && graceExpiry) {
    return (
      <Link
        href={`https://${courseId}.iiskills.in/dashboard`}
        className="px-6 py-2 bg-amber-500 text-white rounded-md text-sm font-bold hover:bg-amber-600 transition-colors"
        title="24-hour temporary access — waiting for payment confirmation"
      >
        ⏳ TEMP ACCESS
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
