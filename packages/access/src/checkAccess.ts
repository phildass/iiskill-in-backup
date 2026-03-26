/**
 * checkAccess.ts
 *
 * The Single Source of Truth for app-level access control.
 *
 * This pure function is the ONLY place in the codebase that decides whether
 * a user may view paid or free content. Using it everywhere eliminates the
 * "ghost paywall" class of bugs caused by duplicated, drifting logic.
 *
 * Rules (evaluated in order):
 *  1. Banned users → no access, anywhere.
 *  2. Admins → full bypass everywhere.
 *  3. All apps (even free) require login.
 *  4. Free apps → any logged-in user may access.
 *  5. Paid apps → user must hold an active entitlement.
 *  6. Default → paywall.
 *
 * Keep this file free of React, Next.js, and browser globals so it can be
 * imported in server middleware, API routes, and client components alike.
 */

/** Identifiers for every learn-* app in the monorepo. */
export type AppId =
  | 'learn-ai'
  | 'learn-developer'
  | 'learn-management'
  | 'learn-pr'
  | 'learn-apt';

/** Apps that are free for any logged-in user. */
const FREE_APPS: ReadonlySet<AppId> = new Set<AppId>(['learn-apt']);

/**
 * Canonical user shape consumed by checkAccess.
 *
 * Callers build this from whatever auth adapter they use (Supabase, the
 * /api/me response, server-side DB lookup, …). The shape must never carry
 * raw credentials or session tokens.
 */
export interface UserPermissions {
  /** true when profiles.is_admin = true */
  is_admin: boolean;
  /** true when profiles.is_banned = true */
  is_banned: boolean;
  /** Array of app_ids the user holds an active paid entitlement for */
  entitlements: string[];
  /** true when the user is authenticated (Supabase session / admin cookie) */
  is_logged_in: boolean;
}

export type AccessReason =
  | 'BANNED'
  | 'ADMIN_OVERRIDE'
  | 'NOT_LOGGED_IN'
  | 'FREE_APP'
  | 'PAID_ENTITLEMENT'
  | 'PAYWALL_REQUIRED';

export interface AccessResult {
  allowed: boolean;
  reason: AccessReason;
}

/**
 * checkAccess — deterministic, pure access check.
 *
 * @param appId - The app/course being requested.
 * @param user  - Resolved permissions for the current user.
 * @returns     - `allowed` flag + reason string.
 */
export const checkAccess = (appId: AppId, user: UserPermissions): AccessResult => {
  // 1. Safety Check: banned users have zero access
  if (user.is_banned) {
    return { allowed: false, reason: 'BANNED' };
  }

  // 2. Admin Bypass: full god-mode access
  if (user.is_admin) {
    return { allowed: true, reason: 'ADMIN_OVERRIDE' };
  }

  // 3. Identification Check: all apps (even free) require a login
  if (!user.is_logged_in) {
    return { allowed: false, reason: 'NOT_LOGGED_IN' };
  }

  // 4. Free App Logic
  if (FREE_APPS.has(appId)) {
    return { allowed: true, reason: 'FREE_APP' };
  }

  // 5. Paid App Logic
  if (user.entitlements.includes(appId)) {
    return { allowed: true, reason: 'PAID_ENTITLEMENT' };
  }

  // 6. Default: fall through to paywall
  return { allowed: false, reason: 'PAYWALL_REQUIRED' };
};
