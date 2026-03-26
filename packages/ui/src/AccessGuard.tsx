'use client';

import React from 'react';
import { checkAccess } from '@iiskills/access';
import type { AppId, UserPermissions } from '@iiskills/access';
import { PayNowCTA } from './PayNowCTA';
import { LoginPrompt } from './LoginPrompt';

export interface AccessGuardProps {
  /** The app/course being protected. */
  appId: AppId;
  /**
   * Resolved permissions for the current user.
   * Build this server-side from the Supabase profile + entitlements tables,
   * or client-side from the /api/me response.
   */
  user: UserPermissions;
  /** Content to render when access is granted. */
  children: React.ReactNode;
}

/**
 * AccessGuard (UI) — wraps lesson content and renders the correct gate UI.
 *
 * This component lives in @iiskills/ui (not @iiskills/access) because it
 * depends on React + Tailwind UI components.  Access logic is delegated
 * entirely to checkAccess() from @iiskills/access so there is one source of
 * truth for the rules.
 *
 * Rendered states
 * ───────────────
 *  allowed             → children
 *  BANNED              → inline restriction notice
 *  NOT_LOGGED_IN       → <LoginPrompt />
 *  PAYWALL_REQUIRED    → <PayNowCTA />
 *  ADMIN_OVERRIDE / *  → children (or a graceful fallback)
 */
export const AccessGuard: React.FC<AccessGuardProps> = ({ appId, user, children }) => {
  const { allowed, reason } = checkAccess(appId, user);

  if (allowed) {
    return <>{children}</>;
  }

  switch (reason) {
    case 'BANNED':
      return (
        <div
          role="alert"
          className="p-6 border-2 border-red-500 bg-red-50 text-red-700 rounded-lg mx-auto max-w-lg mt-12"
        >
          <strong>Account Restricted:</strong> Your account has been restricted due to
          policy violations. Please raise a ticket in your dashboard if you believe
          this is an error.
        </div>
      );

    case 'NOT_LOGGED_IN':
      return <LoginPrompt />;

    case 'PAYWALL_REQUIRED':
      return <PayNowCTA appId={appId} user={user} />;

    default:
      return (
        <div className="p-6 text-center text-gray-600">
          Access Denied.
        </div>
      );
  }
};
