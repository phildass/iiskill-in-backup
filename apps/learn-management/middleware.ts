import { NextRequest, NextResponse } from 'next/server';
import { checkAccess } from '@iiskills/access';
import type { UserPermissions } from '@iiskills/access';

const APP_ID = 'learn-management' as const;
const LOGIN_URL = 'https://iiskills.in/login';

/**
 * Middleware — lightweight authentication guard for /lesson/* routes.
 *
 * Uses checkAccess() from @iiskills/access as the single source of truth
 * for access logic.  Only the NOT_LOGGED_IN reason is handled here (cookie
 * presence check); PAYWALL_REQUIRED and ADMIN_OVERRIDE are handled by the
 * AccessGuard component which has DB access.
 *
 * Flow:
 *  1. Non-lesson routes pass through immediately.
 *  2. Presence of a Supabase auth cookie OR admin_session cookie is treated
 *     as is_logged_in=true for this lightweight edge check.
 *  3. checkAccess() is called; if reason === 'NOT_LOGGED_IN' → redirect to
 *     iiskills.in/login?returnTo=<current URL>.
 */
export function middleware(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl;

  // Only guard /lesson/* routes
  if (!pathname.startsWith('/lesson/')) {
    return NextResponse.next();
  }

  // Lightweight session detection: presence of any Supabase auth cookie
  // OR the admin_session cookie is enough to pass the login check.
  // Full entitlement checks happen in the AccessGuard component (DB-backed).
  const hasSbSession = req.cookies.getAll().some(
    (c) => c.name.startsWith('sb-') && c.name.endsWith('-auth-token'),
  );
  const hasAdminSession = req.cookies.has('admin_session');

  const userPermissions: UserPermissions = {
    is_admin: false,       // cannot verify without DB in Edge middleware
    is_banned: false,      // cannot verify without DB in Edge middleware
    is_logged_in: hasSbSession || hasAdminSession,
    entitlements: [],      // entitlement check deferred to AccessGuard
  };

  const { allowed, reason } = checkAccess(APP_ID, userPermissions);

  if (!allowed && reason === 'NOT_LOGGED_IN') {
    const loginUrl = new URL(LOGIN_URL);
    loginUrl.searchParams.set('returnTo', req.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/lesson/:slug*'],
};
