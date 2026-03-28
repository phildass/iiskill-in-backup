import type { Metadata } from 'next';
import { UserProvider } from '@iiskills/hooks';
import { AccessProvider } from '@iiskills/access';
import { Navbar } from '@iiskills/ui';
import { ServiceWorkerRegistrar } from '@/app/lib/ServiceWorkerRegistrar';
import './globals.css';

export const metadata: Metadata = {
  title: 'iiskills — Skilling India',
  description: '2,400 structured lessons across 8 disciplines plus Aptitude training.',
  manifest: '/manifest.json',
  icons: {
    icon: '/images/iiskills.png',
    shortcut: '/images/iiskills.png',
    apple: '/images/iiskills.png',
  },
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
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
