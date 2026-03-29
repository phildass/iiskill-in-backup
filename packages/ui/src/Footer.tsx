'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

/** Absolute URL for every app in the iiskills suite. */
const APP_URLS: Record<string, string> = {
  'main': 'https://iiskills.in',
  'learn-ai': 'https://learn-ai.iiskills.in',
  'learn-apt': 'https://learn-apt.iiskills.in',
  'learn-chemistry': 'https://learn-chemistry.iiskills.in',
  'learn-developer': 'https://learn-developer.iiskills.in',
  'learn-geography': 'https://learn-geography.iiskills.in',
  'learn-management': 'https://learn-management.iiskills.in',
  'learn-math': 'https://learn-math.iiskills.in',
  'learn-physics': 'https://learn-physics.iiskills.in',
  'learn-pr': 'https://learn-pr.iiskills.in',
};

const APP_NAMES: Record<string, string> = {
  'main': 'iiskills Suite',
  'learn-ai': 'Learn AI',
  'learn-apt': 'Learn Aptitude',
  'learn-chemistry': 'Learn Chemistry',
  'learn-developer': 'Learn Web Dev',
  'learn-geography': 'Learn Geography',
  'learn-management': 'Learn Management',
  'learn-math': 'Learn Math',
  'learn-physics': 'Learn Physics',
  'learn-pr': 'Learn PR',
};

// ── PWA install button ────────────────────────────────────────────────────────
/**
 * BeforeInstallPromptEvent — browser's PWA install-prompt event.
 * Not yet in the TypeScript lib types; typed here for the install button logic.
 */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallButtonProps {
  label: string;
  /** When true, the button drives the install of the *main* iiskills.in PWA
   *  by opening its URL in a new tab (cross-origin install cannot be triggered
   *  programmatically — the browser's omnibox install button handles it). */
  isSuite?: boolean;
}

function InstallButton({ label, isSuite = false }: InstallButtonProps) {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (isSuite) return; // Suite button opens a link, no prompt needed

    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => setInstalled(true));

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, [isSuite]);

  const handleInstall = useCallback(async () => {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') setInstalled(true);
    setPrompt(null);
  }, [prompt]);

  if (installed) {
    return (
      <span className="inline-flex items-center gap-1.5 text-green-700 font-medium text-sm">
        ✅ {label} installed
      </span>
    );
  }

  if (isSuite) {
    return (
      <a
        href="https://iiskills.in"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
      >
        <span aria-hidden="true">⬇️</span>
        {label}
      </a>
    );
  }

  if (!prompt) {
    // Not yet installable (already installed, or browser doesn't support PWA)
    return null;
  }

  return (
    <button
      onClick={handleInstall}
      className="inline-flex items-center gap-2 bg-white text-blue-600 border-2 border-blue-600 px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
    >
      <span aria-hidden="true">⬇️</span>
      {label}
    </button>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────
export interface FooterProps {
  /**
   * The current app's identifier (e.g. 'main', 'learn-ai').
   * Controls which course name + URL appears on the "Download Current App" button.
   */
  appId: string;
}

/**
 * Footer — universal footer for all iiskills apps.
 *
 * Contains:
 *  - PWA download disclaimer (browser-first note)
 *  - "Download iiskills Suite" button (main PWA)
 *  - "Download Current App" button (this sub-app's PWA, if browser supports it)
 *  - Support notice + social links + legal
 */
export default function Footer({ appId }: FooterProps) {
  const currentAppName = APP_NAMES[appId] ?? appId;
  const currentAppUrl  = APP_URLS[appId]  ?? 'https://iiskills.in';
  const isMain = appId === 'main';

  return (
    <footer className="border-t border-slate-200 bg-white py-10 px-6 text-sm text-gray-500">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* ── PWA download notice ─────────────────────────────────── */}
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-4 text-blue-800 text-center text-sm">
          <p className="mb-1 font-medium">📱 Works great in your browser</p>
          <p>
            This app works fine in the browser and hence we do not insist that you
            download it, but if you prefer, you can download it from the footer.
          </p>
        </div>

        {/* ── Download buttons ────────────────────────────────────── */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <InstallButton label="Download iiskills Suite" isSuite />
          {!isMain && (
            <InstallButton label={`Download ${currentAppName}`} />
          )}
        </div>

        {/* ── Support notice ──────────────────────────────────────── */}
        <p className="text-center">
          Check your{' '}
          <a href="https://iiskills.in/dashboard" className="text-blue-600 hover:underline">
            Dashboard
          </a>{' '}
          for status updates. Support is handled via internal tickets.{' '}
          <span className="text-gray-400">
            (Requires login — even for free courses like Learn Aptitude.)
          </span>
        </p>

        {/* ── Brand links ─────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
          <a href="https://iiskills.in" className="hover:text-blue-600 transition-colors" target="_blank" rel="noopener noreferrer">iiskills.in</a>
          <span aria-hidden="true">·</span>
          <a href="https://aienter.in" className="hover:text-blue-600 transition-colors" target="_blank" rel="noopener noreferrer">aienter.in</a>
          <span aria-hidden="true">·</span>
          <a href="mailto:support@iiskills.in" className="hover:text-blue-600 transition-colors">support@iiskills.in</a>
          <span aria-hidden="true">·</span>
          <a href="https://www.linkedin.com/company/iiskills" className="hover:text-blue-600 transition-colors" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <span aria-hidden="true">·</span>
          <a href="https://twitter.com/iiskills_in" className="hover:text-blue-600 transition-colors" target="_blank" rel="noopener noreferrer">Twitter / X</a>
        </div>

        {/* ── Legal ───────────────────────────────────────────────── */}
        <p className="text-center text-xs">
          <a href="https://iiskills.in/terms" className="hover:text-blue-600 transition-colors">
            Terms &amp; Conditions
          </a>
          {' · '}
          <a href="https://iiskills.in/privacy" className="hover:text-blue-600 transition-colors">
            Privacy Policy
          </a>
          {' · '}
          <span>&copy; {new Date().getFullYear()} iiskills. All rights reserved.</span>
        </p>

      </div>
    </footer>
  );
}
