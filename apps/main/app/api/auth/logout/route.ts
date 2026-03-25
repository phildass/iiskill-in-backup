import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

/** Must match the derivation in /api/admin/login/route.ts */
function deriveSessionToken(password: string): string {
  return createHmac('sha256', password).update('iiskills_admin_session_v1').digest('hex');
}

/**
 * GET /api/auth/logout
 *
 * Universal sign-out endpoint:
 *  1. Clears the admin HMAC session cookie (if present and valid).
 *  2. Signs out of Supabase (if a student session exists).
 *
 * Redirects to /login when done.
 * Using GET allows plain <a href="..."> navigation from any sub-domain.
 */
export async function GET(): Promise<NextResponse> {
  const cookieStore = await cookies();

  // ── 1. Clear admin session ──────────────────────────────────────────────────
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminPassword) {
    const sessionCookie = cookieStore.get('admin_session');
    if (sessionCookie?.value) {
      const expectedToken = deriveSessionToken(adminPassword);
      if (sessionCookie.value === expectedToken) {
        cookieStore.set('admin_session', '', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          path: '/',
          maxAge: 0,
        });
      }
    }
  }

  // ── 2. Sign out of Supabase student session ─────────────────────────────────
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          },
        },
      });
      await supabase.auth.signOut();
    } catch {
      // Non-fatal — proceed to redirect regardless
    }
  }

  // NEXT_PUBLIC_APP_URL should be set to 'https://iiskills.in' in production.
  return NextResponse.redirect(new URL('/login', process.env.NEXT_PUBLIC_APP_URL ?? 'https://iiskills.in'));
}
