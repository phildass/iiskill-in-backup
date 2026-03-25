'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useUser } from '@iiskills/hooks';

interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}

const BASE_NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'All Courses', href: '/#courses' },
  { label: 'Register', href: 'https://iiskills.in/register', external: true },
  { label: 'Login', href: 'https://iiskills.in/login', external: true },
];

/**
 * Navbar – Universal responsive navigation bar for all iiskills pages.
 *
 * - Displays the iiskills logo/brand on the left.
 * - Shows Home, All Courses, Register, Login links on all pages.
 * - Adds an Admin link when the logged-in user has the ADMIN role.
 * - Highlights the active route using a blue background pill.
 * - Collapses to a hamburger menu on mobile.
 *
 * Must be rendered inside a <UserProvider> tree.
 */
export default function Navbar() {
  const pathname = usePathname();
  const { user, loading } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  const links: NavLink[] = isAdmin
    ? [...BASE_NAV_LINKS, { label: 'Admin', href: '/admin' }]
    : BASE_NAV_LINKS;

  const isActive = (href: string): boolean => {
    if (href.startsWith('http')) return false;
    if (href === '/' || href === '/#courses') return pathname === '/';
    return pathname.startsWith(href);
  };

  const linkClass = (href: string): string =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
      isActive(href)
        ? 'bg-primary text-white shadow-sm'
        : 'text-gray-700 hover:bg-blue-50 hover:text-primary'
    }`;

  const mobileLinkClass = (href: string): string =>
    `block px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-150 ${
      isActive(href)
        ? 'bg-primary text-white'
        : 'text-gray-700 hover:bg-blue-50 hover:text-primary'
    }`;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* ── Brand ──────────────────────────────────────────── */}
          <Link href="/" className="flex items-center gap-1 shrink-0">
            <span className="text-primary font-extrabold text-xl tracking-tight">iiskills</span>
            <span className="text-gray-400 font-semibold text-base">.in</span>
          </Link>

          {/* ── Desktop nav ────────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  className={linkClass(link.href)}
                >
                  {link.label}
                </a>
              ) : (
                <Link key={link.href} href={link.href} className={linkClass(link.href)}>
                  {link.label}
                </Link>
              ),
            )}

            {/* User indicator (shown when logged in) */}
            {!loading && user && (
              <span className="ml-3 text-xs text-gray-500 border border-gray-200 rounded-full px-3 py-1 bg-gray-50 hidden lg:inline-block truncate max-w-[180px]">
                {user.email}
              </span>
            )}
          </div>

          {/* ── Mobile hamburger ───────────────────────────────── */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileOpen}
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
        <div className="md:hidden border-t border-gray-200 bg-white shadow-lg">
          <div className="px-4 py-3 space-y-1">
            {links.map((link) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  className={mobileLinkClass(link.href)}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className={mobileLinkClass(link.href)}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ),
            )}
            {!loading && user && (
              <div className="pt-2 mt-2 border-t border-gray-100 text-xs text-gray-500 px-4">
                Signed in as {user.email}
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
