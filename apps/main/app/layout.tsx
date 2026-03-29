import type { Metadata } from 'next';
import { UserProvider } from '@iiskills/hooks';
import { AccessProvider } from '@iiskills/access';
import { Navbar, UserRow } from '@iiskills/ui';
import { ServiceWorkerRegistrar } from '@/app/lib/ServiceWorkerRegistrar';
import './globals.css';

export const metadata: Metadata = {
  title: 'iiskills — Skilling India',
  description: '2,400 structured lessons across 8 disciplines plus Aptitude training.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: 'https://iiskills.in/images/iiskills.png', href: 'https://iiskills.in/images/iiskills.png' },
    ],
    shortcut: 'https://iiskills.in/images/iiskills.png',
    apple: [
      { url: 'https://iiskills.in/images/iiskills.png', href: 'https://iiskills.in/images/iiskills.png' },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <UserProvider>
          <AccessProvider>
            <Navbar />
            {/* User identity row — visible only when signed in */}
            <UserRow />
            {children}
          </AccessProvider>
        </UserProvider>
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
