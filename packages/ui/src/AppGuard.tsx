'use client';

import { useEffect } from 'react';

/**
 * AppGuard — validates NEXT_PUBLIC_APP_ID at runtime (client only).
 *
 * Renders nothing visible; only exists to enforce app identity.
 * Logs a clear error in development when the env var is missing or mismatched.
 * Never throws — it logs instead, so it never crashes the page.
 *
 * Mount this once in each app's root layout, passing the expected appId
 * that matches the app's directory name and .env.production NEXT_PUBLIC_APP_ID.
 *
 * Example:
 *   <AppGuard expectedAppId="learn-management" />
 */

// Read once at module load time (NEXT_PUBLIC_* are inlined at build time anyway).
const runtimeAppId = process.env.NEXT_PUBLIC_APP_ID;

export default function AppGuard({ expectedAppId }: { expectedAppId: string }) {
  useEffect(() => {
    if (!runtimeAppId) {
      console.error(
        `[AppGuard] NEXT_PUBLIC_APP_ID is not set. ` +
          `Expected "${expectedAppId}". Add NEXT_PUBLIC_APP_ID=${expectedAppId} ` +
          `to apps/${expectedAppId}/.env.production`,
      );
      return;
    }

    if (runtimeAppId !== expectedAppId) {
      console.error(
        `[AppGuard] App identity mismatch: NEXT_PUBLIC_APP_ID="${runtimeAppId}" ` +
          `but this app expects "${expectedAppId}". ` +
          `This usually means PM2 cwd is wrong or the wrong build artifact is running.`,
      );
    }
  }, [expectedAppId]);

  return null;
}
