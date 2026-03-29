import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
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
 *  2. Supabase student session (SSR cookies) + entitlements from DB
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
          email: '',
        };
        return NextResponse.json({ user });
      }
    }
  }

  // ── 2. Supabase student session ─────────────────────────────────────────────
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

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
        // Check if the user has an ADMIN role in the profiles table
        let role: 'STUDENT' | 'ADMIN' = 'STUDENT';
        let entitledCourses: string[] = [];
        let profileName: string | undefined;

        if (serviceRoleKey) {
          try {
            const adminClient = createClient(supabaseUrl, serviceRoleKey);

            // Fetch role from profiles table
            const { data: profile } = await adminClient
              .from('profiles')
              .select('role, full_name')
              .eq('id', sbUser.id)
              .single();

            if (profile?.role === 'ADMIN') {
              role = 'ADMIN';
            }

            profileName = (profile as { full_name?: string } | null)?.full_name ?? undefined;

            // Fetch active entitlements (only for STUDENT)
            if (role === 'STUDENT') {
              const now = new Date().toISOString();
              const { data: ents } = await adminClient
                .from('entitlements')
                .select('app_id')
                .eq('user_id', sbUser.id)
                .or(`ends_at.is.null,ends_at.gt.${now}`);

              entitledCourses = (ents ?? []).map((e: { app_id: string }) => e.app_id);
            }
          } catch {
            // DB unavailable — return user with empty entitlements
          }
        }

        if (role === 'ADMIN') {
          const user: AppUser = {
            role: 'ADMIN',
            unrestricted: true,
            bypassPaywall: true,
            email: sbUser.email ?? '',
            name: profileName,
          };
          return NextResponse.json({ user });
        }

        const user: AppUser = {
          role: 'STUDENT',
          entitledCourses,
          email: sbUser.email ?? '',
          name: profileName,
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

