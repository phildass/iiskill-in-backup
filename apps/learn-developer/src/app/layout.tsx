import type { Metadata } from 'next';
import { UserProvider } from '@iiskills/hooks';
import { AccessProvider } from '@iiskills/access';
import { Navbar } from '@iiskills/ui';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'iiskills — Web Development | Skilling India',
  description: 'Build modern web apps with HTML, CSS, JavaScript, and the latest frameworks.',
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
