import type { Metadata } from 'next';
import { AccessProvider } from '@iiskills/access';
import { UserProvider } from '@iiskills/hooks';
import { Navbar } from '@iiskills/ui';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'iiskills — Skilling India',
  description: 'iiskills learning platform',
  manifest: '/manifest.json',
};

/**
 * Root layout — Global Entry Point.
 *
 * Layer order (outermost → innermost):
 *   UserProvider  – fetches /api/me once; provides AppUser | null to the whole tree.
 *   AccessProvider – reads from UserProvider; exposes { user, loading } to AccessGuard.
 *   children       – all routes; none of them perform auth or paywall calculations.
 *
 * The "Logic Sandwich" principle: no page or component inside children may
 * import useAccess directly or compute paywall state — only AccessGuard may.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <UserProvider>
          <AccessProvider>
            <Navbar />
            {children}
          </AccessProvider>
        </UserProvider>
      </body>
    </html>
  );
}
