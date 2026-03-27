import type { Metadata } from 'next';
import { UserProvider } from '@iiskills/hooks';
import { AccessProvider } from '@iiskills/access';
import { Navbar } from '@iiskills/ui';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'iiskills — Public Relations | Skilling India',
  description: 'Craft compelling narratives and master brand communications.',
  manifest: '/manifest.json',
};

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
