'use client';

import { useEffect } from 'react';

/**
 * ServiceWorkerRegistrar
 *
 * Registers /sw.js and requests Notification permission once the user
 * has interacted with the page (avoids the intrusive "Allow notifications?"
 * prompt on first load).
 *
 * Drop this anywhere inside the root layout's client tree.
 */
export function ServiceWorkerRegistrar(): null {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;

    // Register the service worker
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .catch((err) => {
        console.warn('[SW] Registration failed:', err);
      });

    // Request notification permission on first user gesture
    const requestPermission = () => {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
      window.removeEventListener('click', requestPermission);
    };
    window.addEventListener('click', requestPermission, { once: true });
  }, []);

  return null;
}
