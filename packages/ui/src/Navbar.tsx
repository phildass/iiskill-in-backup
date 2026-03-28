'use client';

import { useState } from 'react';
import { useUser } from '@iiskills/hooks';

/** The exact text shown in the top marquee banner across all iiskills apps. */
export const MARQUEE_TEXT =
  '🚧 TEST SITE — For development and testing only. Do not make any payments. Data is raw and not guaranteed to be verified. 🚧';

const MAIN = 'https://iiskills.in';

interface NavLink {
  label: string;
  href: string;
  /** Visual accent used to group/highlight sections */
  accent?: 'admin' | 'auth';
}

/**
 * Navbar – Universal responsive navigation bar for all iiskills sub-apps.
 *
 * Sections shown based on login state and role:
 *  - Always:           Home, All Courses, Skilling
 *  - Logged out:       Register, Login
 *  - Logged in:        My Dashboard, Certifications
 *  - ADMIN only:       Admin Panel  (+ ADMIN badge)
 *  - Paid user:        PAID USER badge
 *  - Logged in:        Sign Out
 *
 * All links use absolute iiskills.in URLs so the component works correctly
 * when embedded in any sub-domain (learn-*.iiskills.in).
 *
 * Must be rendered inside a <UserProvider> tree.
 */
export default function Navbar() {
  const { user, loading } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoggedIn = !loading && !!user;
  const isAdmin = user?.role === 'ADMIN';
  const isPaidUser =
    user?.role === 'STUDENT' &&
    (user as { role: 'STUDENT'; entitledCourses: string[]; email: string }).entitledCourses
      .length > 0;

  /** Build the ordered link list based on auth state. */
  const links: NavLink[] = [
    { label: 'Home', href: `${MAIN}/` },
    { label: 'Courses', href: `${MAIN}/courses` },
    { label: 'Certification', href: `${MAIN}/certification` },
    { label: 'Newsletter', href: `${MAIN}/skilling` },
    { label: 'About', href: `${MAIN}/about` },
    { label: 'Terms', href: `${MAIN}/terms` },
    ...(isLoggedIn
      ? [
          // "My Dashboard" lives in the UserRow below the navbar — not here.
          { label: 'Certificates', href: `${MAIN}/certificates` },
        ]
      : [
          { label: 'Register', href: `${MAIN}/register`, accent: 'auth' as const },
          { label: 'Login', href: `${MAIN}/login`, accent: 'auth' as const },
        ]),
    // Admin link: conditional on real auth state — never shown to non-admins.
    // "My Dashboard" and "Admin Panel" shortcuts also live in UserRow; the
    // Admin nav link here is kept for direct navigation without scrolling.
    ...(isAdmin ? [{ label: 'Admin', href: `${MAIN}/admin`, accent: 'admin' as const }] : []),
  ];

  const baseClass =
    'px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

  const linkClass = (link: NavLink): string => {
    if (link.accent === 'admin')
      return `${baseClass} bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200`;
    if (link.accent === 'auth')
      return `${baseClass} bg-primary text-white hover:bg-blue-700 shadow-sm`;
    return `${baseClass} text-gray-700 hover:bg-blue-50 hover:text-primary`;
  };

  const mobileLinkClass = (link: NavLink): string => {
    if (link.accent === 'admin')
      return `block px-4 py-3 rounded-lg text-sm font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 transition-colors duration-150`;
    if (link.accent === 'auth')
      return `block px-4 py-3 rounded-lg text-sm font-medium bg-primary text-white hover:bg-blue-700 transition-colors duration-150`;
    return `block px-4 py-3 rounded-lg text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-primary transition-colors duration-150`;
  };

  const marqueeText = MARQUEE_TEXT;

  return (
    <nav
      className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm"
      aria-label="Main navigation"
    >
      {/* ── Test Site Marquee ──────────────────────────────── */}
      <div
        className="w-full overflow-hidden bg-yellow-400 py-1.5"
        role="status"
        aria-live="polite"
        aria-label="Test site notice"
      >
        <div className="flex motion-safe:animate-marquee whitespace-nowrap">
          <span className="flex shrink-0">
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="mx-10 text-black font-bold text-sm uppercase tracking-wide">
                {marqueeText}
              </span>
            ))}
          </span>
          <span className="flex shrink-0" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="mx-10 text-black font-bold text-sm uppercase tracking-wide">
                {marqueeText}
              </span>
            ))}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* ── Brand ──────────────────────────────────────────── */}
          <a href={`${MAIN}/`} className="flex items-center gap-3 shrink-0" aria-label="iiskills home">
            {/* iiskills logo — increased size for readability */}
            <img
              src={`${MAIN}/images/iiskills.png`}
              alt="iiskills"
              className="h-10 w-10 rounded-sm object-contain"
              width={40}
              height={40}
            />
            {/* aienter logo */}
            <img
              src={`${MAIN}/images/aienter-favicon.png`}
              alt="aienter"
              className="h-10 w-10 rounded-sm object-contain"
              width={40}
              height={40}
            />
            <span className="text-primary font-extrabold text-xl tracking-tight">iiskills</span>
          </a>

          {/* ── Desktop nav ────────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-2">
            {links.map((link) => (
              <a key={link.href} href={link.href} className={linkClass(link)}>
                {link.label}
              </a>
            ))}

            {/* ── User badges + info ──────────────────────────── */}
            {isLoggedIn && (
              <>
                <span className="h-5 w-px bg-gray-200 mx-1" aria-hidden="true" />

                {/* ADMIN badge */}
                {isAdmin && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    ADMIN
                  </span>
                )}

                {/* PAID USER badge — shown when student has at least one active entitlement */}
                {isPaidUser && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-green-100 text-green-800 border border-green-200">
                    PAID USER
                  </span>
                )}

                {/* User email */}
                <span
                  className="text-xs text-gray-500 border border-gray-200 rounded-full px-3 py-1 bg-gray-50 hidden lg:inline-block truncate max-w-[200px]"
                  title={user.email}
                  aria-label={`Signed in as ${user.email}`}
                >
                  {user.email}
                </span>

                {/* Sign out */}
                <a
                  href={`${MAIN}/api/auth/logout`}
                  className={`${baseClass} text-gray-500 hover:text-red-600 hover:bg-red-50 border border-gray-200`}
                >
                  Sign Out
                </a>
              </>
            )}

            {/* Skeleton spacer while loading */}
            {loading && (
              <span className="h-8 w-20 rounded-lg bg-gray-100 animate-pulse" aria-hidden="true" />
            )}
          </div>

          {/* ── Mobile hamburger ───────────────────────────────── */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* ── Mobile dropdown ──────────────────────────────────── */}
      {mobileOpen && (
        <div
          id="mobile-nav"
          className="md:hidden border-t border-gray-200 bg-white shadow-lg"
          role="navigation"
          aria-label="Mobile navigation"
        >
          <div className="px-4 py-3 space-y-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={mobileLinkClass(link)}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ))}

            {isLoggedIn && (
              <>
                <div className="border-t border-gray-100 pt-2 mt-2 space-y-1">
                  {/* Badges on mobile */}
                  <div className="flex gap-2 px-4 py-1">
                    {isAdmin && (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        ADMIN
                      </span>
                    )}
                    {isPaidUser && (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-green-100 text-green-800 border border-green-200">
                        PAID USER
                      </span>
                    )}
                  </div>
                  <div className="px-4 py-1 text-xs text-gray-400 truncate" aria-label={`Signed in as ${user.email}`}>
                    Signed in as {user.email}
                  </div>
                  <a
                    href={`${MAIN}/api/auth/logout`}
                    className="block px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors duration-150"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign Out
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

