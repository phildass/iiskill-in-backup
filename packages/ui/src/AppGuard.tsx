'use client';

import { useEffect } from 'react';

/**
 * AppGuard — validates NEXT_PUBLIC_APP_ID at runtime.
 *
 * Renders nothing visible; only exists to enforce app identity.
 * Throws loudly in development if the env var is missing or mismatched.
 *
 * Mount this once in each app's root layout, passing the expected appId
 * that matches the app's directory name and .env.production NEXT_PUBLIC_APP_ID.
 *
 * Example:
 *   <AppGuard expectedAppId="learn-management" />
 */
export default function AppGuard({ expectedAppId }: { expectedAppId: string }) {
  const runtimeId = process.env.NEXT_PUBLIC_APP_ID;

  useEffect(() => {
    if (!runtimeId) {
      const msg = `[AppGuard] NEXT_PUBLIC_APP_ID is not set. ` +
        `Expected "${expectedAppId}". Add NEXT_PUBLIC_APP_ID=${expectedAppId} to apps/${expectedAppId}/.env.production`;
      console.error(msg);
      if (process.env.NODE_ENV !== 'production') {
        throw new Error(msg);
      }
      return;
    }

    if (runtimeId !== expectedAppId) {
      const msg = `[AppGuard] App identity mismatch: NEXT_PUBLIC_APP_ID="${runtimeId}" ` +
        `but this app expects "${expectedAppId}". ` +
        `This usually means PM2 cwd is wrong or the wrong build artifact is running.`;
      console.error(msg);
      if (process.env.NODE_ENV !== 'production') {
        throw new Error(msg);
      }
    }
  }, [runtimeId, expectedAppId]);

  // Also validate at build time (server-side); throw in dev, warn in prod.
  if (typeof window === 'undefined') {
    if (!runtimeId) {
      const msg = `[AppGuard] NEXT_PUBLIC_APP_ID is not set for app "${expectedAppId}"`;
      if (process.env.NODE_ENV !== 'production') {
        throw new Error(msg);
      }
      console.warn(msg);
    } else if (runtimeId !== expectedAppId) {
      const msg = `[AppGuard] Identity mismatch: NEXT_PUBLIC_APP_ID="${runtimeId}" but expected "${expectedAppId}"`;
      if (process.env.NODE_ENV !== 'production') {
        throw new Error(msg);
      }
      console.warn(msg);
    }
  }

  return null;
}
