/**
 * iiskills.in — Service Worker
 *
 * Handles:
 *   1. Push events  – shows a browser notification when the server sends a
 *      Web Push message (e.g., "Course Unlocked" fired by the aienter.in webhook).
 *   2. notificationclick – opens the relevant dashboard URL on tap.
 *
 * Registration: see apps/main/app/lib/ServiceWorkerRegistrar.tsx
 *
 * $0-cost: this uses the browser's built-in Push API.  No third-party
 * notification service is required.  The only server-side cost is the free
 * Supabase Edge Function (or any server route) that calls the Web Push
 * endpoint using the VAPID keys documented in .env.example.
 */

'use strict';

// ── Push event ───────────────────────────────────────────────────────────────
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: 'iiskills', body: event.data ? event.data.text() : '' };
  }

  const title = data.title ?? 'iiskills — Skilling India';
  const options = {
    body: data.body ?? 'You have a new update.',
    icon: '/icons/icon.svg',
    badge: '/icons/icon.svg',
    tag: data.tag ?? 'iiskills-notification',
    renotify: true,
    data: { url: data.url ?? '/dashboard' },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// ── Notification click ───────────────────────────────────────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url ?? '/dashboard';

  event.waitUntil(
    clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Focus an existing window if one is already open
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            client.navigate(url);
            return client.focus();
          }
        }
        // Otherwise open a new window
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});
