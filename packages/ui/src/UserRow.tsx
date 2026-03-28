'use client';

import { useUser } from '@iiskills/hooks';

const MAIN = 'https://iiskills.in';

/**
 * UserRow — identity strip rendered immediately below the universal Navbar.
 *
 * Shows:
 *  - The signed-in user's email address (identity confirmation)
 *  - "My Dashboard" shortcut link
 *  - "Admin Panel" shortcut if the user is an admin (one place, one link)
 *
 * Hidden entirely when no user is signed in or while loading.
 *
 * Place this as the first child of <main> (or directly after <Navbar />)
 * in the root layout so it is visible on every page of the main site.
 */
export default function UserRow() {
  const { user, loading } = useUser();

  // Hide while loading or when no user is signed in
  if (loading || !user) return null;

  const isAdmin = user.role === 'ADMIN';

  return (
    <div
      className="bg-blue-50 border-b border-blue-100 py-2 px-4"
      role="region"
      aria-label="Signed-in user"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap">
        {/* Identity */}
        <span className="text-sm text-gray-600">
          Signed in as{' '}
          <strong className="text-gray-900 font-semibold">{user.email}</strong>
          {isAdmin && (
            <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
              ADMIN
            </span>
          )}
        </span>

        {/* Shortcut links */}
        <div className="flex items-center gap-4 text-sm font-medium">
          <a
            href={`${MAIN}/dashboard`}
            className="text-primary hover:underline whitespace-nowrap"
          >
            My Dashboard →
          </a>
          {isAdmin && (
            <a
              href={`${MAIN}/admin`}
              className="text-amber-700 hover:underline whitespace-nowrap"
            >
              Admin Panel →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
