/**
 * auth.ts
 *
 * Shared authentication helper for API Route Handlers.
 *
 * Priority:
 *  1. HMAC-derived admin_session cookie (simple admin login)
 *  2. Supabase SSR session (student / Supabase-admin)
 *
 * Returns a fully resolved RequestUser or null if the request is unauthenticated.
 * All downstream API routes must call getRequestUser() instead of duplicating auth logic.
 */

import { createHmac } from 'crypto';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

/** Must match the derivation used in /api/admin/login/route.ts */
function deriveSessionToken(password: string): string {
  return createHmac('sha256', password).update('iiskills_admin_session_v1').digest('hex');
}

export interface RequestUser {
  userId: string;
  email: string;
  isAdmin: boolean;
  isBanned: boolean;
  isPaidUser: boolean;
  /** Active entitlement app_ids — empty for admin (admins bypass paywall). */
  entitlements: string[];
  strikesCount: number;
}

/**
 * getRequestUser — resolves the authenticated user for a Route Handler.
 *
 * @returns RequestUser if authenticated, null otherwise.
 */
export async function getRequestUser(): Promise<RequestUser | null> {
  const cookieStore = await cookies();

  // ── 1. Admin session ────────────────────────────────────────────────────────
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminPassword) {
    const sessionCookie = cookieStore.get('admin_session');
    if (sessionCookie?.value === deriveSessionToken(adminPassword)) {
      return {
        userId: 'admin',
        email: 'admin@iiskills.in',
        isAdmin: true,
        isBanned: false,
        isPaidUser: false,
        entitlements: [],
        strikesCount: 0,
      };
    }
  }

  // ── 2. Supabase session ─────────────────────────────────────────────────────
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey) return null;

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll() {},
      },
    });

    const { data: { user: sbUser } } = await supabase.auth.getUser();
    if (!sbUser) return null;

    // Fetch profile if service role key is available
    if (serviceRoleKey) {
      const adminClient = createClient(supabaseUrl, serviceRoleKey);

      const { data: profile } = await adminClient
        .from('profiles')
        .select('role, is_banned, is_paid_user, strikes_count')
        .eq('id', sbUser.id)
        .single();

      const isAdmin = profile?.role === 'ADMIN';
      const isBanned = profile?.is_banned ?? false;
      const isPaidUser = profile?.is_paid_user ?? false;
      const strikesCount = profile?.strikes_count ?? 0;

      let entitlements: string[] = [];
      if (!isAdmin) {
        const now = new Date().toISOString();
        const { data: ents } = await adminClient
          .from('entitlements')
          .select('app_id')
          .eq('user_id', sbUser.id)
          .or(`ends_at.is.null,ends_at.gt.${now}`);
        entitlements = (ents ?? []).map((e: { app_id: string }) => e.app_id);
      }

      return {
        userId: sbUser.id,
        email: sbUser.email ?? '',
        isAdmin,
        isBanned,
        isPaidUser: isPaidUser || entitlements.length > 0,
        entitlements,
        strikesCount,
      };
    }

    // Service role unavailable — return minimal user (read-only, no entitlements)
    return {
      userId: sbUser.id,
      email: sbUser.email ?? '',
      isAdmin: false,
      isBanned: false,
      isPaidUser: false,
      entitlements: [],
      strikesCount: 0,
    };
  } catch {
    return null;
  }
}
