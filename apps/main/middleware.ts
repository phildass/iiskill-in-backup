import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'crypto';

/** Must match the derivation in /api/admin/login/route.ts */
function deriveSessionToken(password: string): string {
  return createHmac('sha256', password).update('iiskills_admin_session_v1').digest('hex');
}

/**
 * Middleware — server-side route protection.
 *
 * Rules:
 *  - /admin/* routes require a valid admin_session cookie.
 *    Unauthenticated requests are redirected to /admin (the login form).
 *  - All other routes pass through unchanged.
 *
 * Note: /admin itself is excluded from the redirect loop (it's the login page).
 */
export function middleware(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl;

  // Guard /admin (the login page) and all /admin/* sub-routes.
  // /admin itself is allowed through when there's no session (it renders the login form).
  // /admin/* sub-routes require a valid session and redirect to /admin if missing.
  if (pathname.startsWith('/admin/') || pathname === '/admin') {
    const adminPassword = process.env.ADMIN_PASSWORD;

    // If ADMIN_PASSWORD is not configured, allow access (dev mode)
    if (!adminPassword) return NextResponse.next();

    const sessionCookie = req.cookies.get('admin_session');
    if (!sessionCookie?.value) {
      // Not logged in — redirect to /admin login form only for sub-routes
      if (pathname !== '/admin') {
        const url = req.nextUrl.clone();
        url.pathname = '/admin';
        return NextResponse.redirect(url);
      }
      return NextResponse.next();
    }

    const expectedToken = deriveSessionToken(adminPassword);
    if (sessionCookie.value !== expectedToken) {
      // Invalid token — clear cookie and redirect to login
      const url = req.nextUrl.clone();
      url.pathname = '/admin';
      const response = NextResponse.redirect(url);
      response.cookies.delete('admin_session');
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
