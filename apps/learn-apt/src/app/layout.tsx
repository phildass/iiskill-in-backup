import type { Metadata } from 'next';
import { UserProvider } from '@iiskills/hooks';
import { AccessProvider } from '@iiskills/access';
import { Navbar, Footer } from '@iiskills/ui';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'iiskills — Aptitude | Skilling India',
  description: 'Sharpen reasoning, quantitative, and verbal aptitude skills for competitive exams.',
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
            {children}
            <Footer appId="learn-apt" />
          </AccessProvider>
        </UserProvider>
      </body>
    </html>
  );
}
