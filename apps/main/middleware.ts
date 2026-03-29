import { NextRequest, NextResponse } from 'next/server';

/**
 * Derives the same session token as /api/admin/login/route.ts but using the
 * Web Crypto API (SubtleCrypto) instead of Node's `crypto` module.
 *
 * Edge Runtime does NOT support Node built-ins such as `createHmac`.
 * This function produces an identical HMAC-SHA-256 hex digest so that tokens
 * set by the login API route remain valid in the middleware check.
 */
async function deriveSessionToken(password: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode('iiskills_admin_session_v1'));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Constant-time string comparison — prevents timing attacks when verifying
 * session tokens. Early return on length mismatch is safe here because the
 * token length (64 hex chars from HMAC-SHA-256) is not secret; only the
 * content is. The XOR loop runs in O(n) regardless of where bytes differ.
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Middleware — server-side route protection for apps/main.
 *
 * Rules:
 *  0. If the request comes from a learn-* subdomain, inject an x-course-id
 *     header so auth pages and API routes know which course the user is
 *     accessing (fixes "Something went wrong" redirect loops on sub-apps).
 *  1. If OTP_DISABLED=true, block any /api/otp/* routes with a 400 and
 *     clear error message.
 *  2. /dashboard/* and /api/tickets/* routes require a Supabase session or
 *     admin_session cookie.  Unauthenticated requests are redirected to
 *     /login?next=/dashboard (preserving the intent).
 *  3. /admin/* routes require a valid admin_session cookie.
 *     Unauthenticated requests are redirected to /admin (the login form).
 *     Any error during token verification redirects to /admin (never crashes).
 */
export async function middleware(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;
  const hostname = req.headers.get('host') || '';

  // ── Subdomain course-context injection ─────────────────────────────────────
  const learnSubdomainMatch = /^(learn-[a-z0-9-]+)\.iiskills\.in$/i.exec(hostname);
  if (learnSubdomainMatch) {
    const subdomain = learnSubdomainMatch[1];
    const courseId = subdomain.replace('learn-', '');

    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-course-id', courseId);

    if (process.env.OTP_DISABLED === 'true' && pathname.startsWith('/api/otp')) {
      return NextResponse.json(
        { error: 'OTP is disabled. Please start payment from iiskills.in so a payment token is included.' },
        { status: 400 },
      );
    }

    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // ── OTP_DISABLED guard ──────────────────────────────────────────────────────
  if (process.env.OTP_DISABLED === 'true' && pathname.startsWith('/api/otp')) {
    return NextResponse.json(
      { error: 'OTP is disabled. Please start payment from iiskills.in so a payment token is included.' },
      { status: 400 },
    );
  }

  // ── Dashboard + Ticket API route guard ─────────────────────────────────────
  // These routes are strictly for registered users.  Any unauthenticated
  // attempt is redirected to /login?next=/dashboard.
  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isTicketApiRoute = pathname.startsWith('/api/tickets');

  if (isDashboardRoute || isTicketApiRoute) {
    const hasSbSession = req.cookies.getAll().some(
      (c) => c.name.startsWith('sb-') && c.name.endsWith('-auth-token'),
    );
    const hasAdminSession = req.cookies.has('admin_session');

    if (!hasSbSession && !hasAdminSession) {
      const loginUrl = req.nextUrl.clone();
      loginUrl.pathname = '/login';
      loginUrl.searchParams.set('next', '/dashboard');
      return NextResponse.redirect(loginUrl);
    }
  }

  // ── Admin route guard ───────────────────────────────────────────────────────
  if (pathname.startsWith('/admin/') || pathname === '/admin') {
    const adminPassword = process.env.ADMIN_PASSWORD;

    // Dev mode: no password configured → allow through (login form shows a
    // misconfigured banner when it calls the API and receives a 500).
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

    // Wrap token derivation + comparison in try-catch so any unexpected error
    // (e.g. malformed env var) produces a clean redirect instead of a 500.
    try {
      const expectedToken = await deriveSessionToken(adminPassword);
      if (!timingSafeEqual(sessionCookie.value, expectedToken)) {
        const url = req.nextUrl.clone();
        url.pathname = '/admin';
        const response = NextResponse.redirect(url);
        response.cookies.delete('admin_session');
        return response;
      }
    } catch {
      // Token derivation failed — redirect to login rather than crashing.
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
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

