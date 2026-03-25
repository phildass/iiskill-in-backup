import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';
import { cookies } from 'next/headers';
import type { AppUser } from '@iiskills/hooks';

/** Must match the derivation in /api/admin/login/route.ts */
function deriveSessionToken(password: string): string {
  return createHmac('sha256', password).update('iiskills_admin_session_v1').digest('hex');
}

/**
 * GET /api/me
 * Returns the currently authenticated user in the canonical AppUser shape.
 *
 * Admin sessions: verified via the `admin_session` HTTP-only cookie whose
 * value is an HMAC token derived from ADMIN_PASSWORD.
 *
 * Student sessions: TODO – replace with Supabase session lookup.
 */
export async function GET(): Promise<NextResponse> {
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminPassword) {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('admin_session');

    if (sessionCookie?.value) {
      const expectedToken = deriveSessionToken(adminPassword);
      if (sessionCookie.value === expectedToken) {
        const user: AppUser = {
          role: 'ADMIN',
          unrestricted: true,
          bypassPaywall: true,
          email: 'admin@iiskills.in',
        };
        return NextResponse.json({ user });
      }
    }
  }

  // TODO: replace with real Supabase student session lookup
  const user: AppUser | null = null;
  return NextResponse.json({ user });
}
