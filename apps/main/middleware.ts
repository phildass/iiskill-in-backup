import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'crypto';

/** Must match the derivation in /api/admin/login/route.ts */
function deriveSessionToken(password: string): string {
  return createHmac('sha256', password).update('iiskills_admin_session_v1').digest('hex');
}

/**
 * Middleware — server-side route protection for apps/main.
 *
 * Rules:
 *  1. If OTP_DISABLED=true, block any /api/otp/* routes with a 400 and
 *     clear error message.
 *  2. /admin/* routes require a valid admin_session cookie.
 *     Unauthenticated requests are redirected to /admin (the login form).
 */
export function middleware(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl;

  // ── OTP_DISABLED guard ──────────────────────────────────────────────────────
  // No OTP UI pages or endpoints should be reachable when OTP is disabled.
  if (process.env.OTP_DISABLED === 'true' && pathname.startsWith('/api/otp')) {
    return NextResponse.json(
      {
        error:
          'OTP is disabled. Please start payment from iiskills.in so a payment token is included.',
      },
      { status: 400 },
    );
  }

  // ── Admin route guard ───────────────────────────────────────────────────────
  if (pathname.startsWith('/admin/') || pathname === '/admin') {
    const adminPassword = process.env.ADMIN_PASSWORD;

    // Dev mode: no password configured → allow all
    if (!adminPassword) return NextResponse.next();

    const sessionCookie = req.cookies.get('admin_session');
    if (!sessionCookie?.value) {
      if (pathname !== '/admin') {
        const url = req.nextUrl.clone();
        url.pathname = '/admin';
        return NextResponse.redirect(url);
      }
      return NextResponse.next();
    }

    const expectedToken = deriveSessionToken(adminPassword);
    if (sessionCookie.value !== expectedToken) {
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
  matcher: ['/admin', '/admin/:path*', '/api/otp/:path*'],
};

