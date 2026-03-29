import type { Metadata } from 'next';
import { UserProvider } from '@iiskills/hooks';
import { AccessProvider } from '@iiskills/access';
import { Navbar } from '@iiskills/ui';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'iiskills — Artificial Intelligence | Skilling India',
  description: 'Master AI, machine learning, and neural networks through 300 structured lessons.',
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
          </AccessProvider>
        </UserProvider>
      </body>
    </html>
  );
}
