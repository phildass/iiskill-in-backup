import type { Metadata } from 'next';
import { UserProvider } from '@iiskills/hooks';
import { AccessProvider } from '@iiskills/access';
import { Navbar } from '@iiskills/ui';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'iiskills — Aptitude | Skilling India',
  description: 'Sharpen reasoning, quantitative, and verbal aptitude skills for competitive exams.',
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
      </body>
    </html>
  );
}
