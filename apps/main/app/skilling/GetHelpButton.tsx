'use client';

import Link from 'next/link';
import { useUser } from '@iiskills/hooks';

/**
 * GetHelpButton — context-aware support CTA for the Skilling India page.
 *
 * - Logged-in users are linked directly to /dashboard/tickets.
 * - Guests are redirected to /register with a tooltip explaining why.
 */
export default function GetHelpButton() {
  const { user, loading } = useUser();

  if (loading) return null;

  if (user) {
    return (
      <Link
        href="/dashboard/tickets"
        className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
      >
        Open My Dashboard →
      </Link>
    );
  }

  return (
    <Link
      href="/register"
      title="Please register or login to raise a support ticket."
      className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition"
    >
      Register to Get Help →
    </Link>
  );
}
