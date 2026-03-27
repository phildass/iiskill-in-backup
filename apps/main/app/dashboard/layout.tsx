'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/app/lib/supabase';

interface Toast {
  id: string;
  title: string;
  body: string;
  type: 'success' | 'info';
}

// ── Course name helper ────────────────────────────────────────────────────────
const COURSE_NAMES: Record<string, string> = {
  'learn-ai': 'Artificial Intelligence',
  'learn-developer': 'Web Development',
  'learn-pr': 'Public Relations',
  'learn-management': 'Business Management',
  'learn-physics': 'Physics',
  'learn-math': 'Mathematics',
  'learn-chemistry': 'Chemistry',
  'learn-geography': 'Geography',
  'learn-apt': 'Aptitude',
};

function courseName(appId: string): string {
  return COURSE_NAMES[appId] ?? appId;
}

/** Auto-dismiss duration for toast notifications (ms). */
const TOAST_AUTO_DISMISS_MS = 8000;
function ToastContainer({ toasts, onDismiss }: {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={[
            'flex items-start gap-3 rounded-xl shadow-xl border px-4 py-3 text-sm pointer-events-auto',
            'animate-[slideUp_0.25s_ease-out]',
            t.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-900'
              : 'bg-blue-50 border-blue-200 text-blue-900',
          ].join(' ')}
        >
          <span className="text-xl leading-none mt-0.5" aria-hidden="true">
            {t.type === 'success' ? '🎉' : '🔔'}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">{t.title}</p>
            <p className="text-xs opacity-80 mt-0.5">{t.body}</p>
          </div>
          <button
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="text-current opacity-50 hover:opacity-100 shrink-0 mt-0.5"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

// ── Layout ────────────────────────────────────────────────────────────────────
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { ...t, id }]);
    // Auto-dismiss after 8 s
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), TOAST_AUTO_DISMISS_MS);

    // Mirror to browser Notification API when the window is not focused
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted' &&
      document.visibilityState !== 'visible'
    ) {
      try {
        new Notification(t.title, {
          body: t.body,
          icon: '/icons/icon.svg',
          tag: id,
        });
      } catch {
        // Notification API may be blocked in some environments
      }
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;

    // Identify the current user, then open Realtime subscriptions
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;

      channel = supabase
        .channel('dashboard-alerts')

        // ── Entitlements: new course unlocked ─────────────────────────────
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'entitlements',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const appId = (payload.new as { app_id?: string }).app_id ?? '';
            addToast({
              type: 'success',
              title: 'Payment Successful! 🎉',
              body: `Your ${courseName(appId)} course is now unlocked. Happy learning!`,
            });
          },
        )

        // ── Tickets: status update ─────────────────────────────────────────
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'tickets',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            const status = (payload.new as { status?: string }).status ?? '';
            addToast({
              type: 'info',
              title: 'Ticket Update 🎫',
              body: `Your support ticket status changed to "${status}". Check your Dashboard for details.`,
            });
          },
        )

        .subscribe();
    });

    return () => {
      if (channel) {
        const supabaseCopy = supabase;
        supabaseCopy.removeChannel(channel);
      }
    };
  }, [addToast]);

  return (
    <>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
