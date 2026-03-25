import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import type { AppUser } from '@iiskills/hooks';

/** Must match the derivation in /api/admin/login/route.ts */
function deriveSessionToken(password: string): string {
  return createHmac('sha256', password).update('iiskills_admin_session_v1').digest('hex');
}

/**
 * GET /api/me
 * Returns the currently authenticated user in the canonical AppUser shape.
 *
 * Priority:
 *  1. Admin session (HMAC cookie)
 *  2. Supabase student session (SSR cookies)
 */
export async function GET(): Promise<NextResponse> {
  const cookieStore = await cookies();

  // ── 1. Admin session ────────────────────────────────────────────────────────
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminPassword) {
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

  // ── 2. Supabase student session ─────────────────────────────────────────────
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll() {
            // Read-only in this context
          },
        },
      });

      const { data: { user: sbUser } } = await supabase.auth.getUser();
      if (sbUser) {
        const user: AppUser = {
          role: 'STUDENT',
          entitledCourses: [],
          email: sbUser.email ?? '',
        };
        return NextResponse.json({ user });
      }
    } catch {
      // Supabase unavailable — fall through to unauthenticated response
    }
  }

  const user: AppUser | null = null;
  return NextResponse.json({ user });
}

