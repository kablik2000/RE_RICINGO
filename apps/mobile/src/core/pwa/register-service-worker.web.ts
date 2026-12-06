import { toAppError } from '@/core/errors';
import { telemetry } from '@/core/telemetry';

import { watchForUpdates } from './app-update';

/**
 * Registers the web app's service worker (ADR-0019), written into production web builds by
 * `scripts/write-service-worker.mjs`, and watches it for new versions. The development server has
 * none, so nothing is cached while developing.
 */
export function registerServiceWorker(): void {
  if (__DEV__ || !('serviceWorker' in navigator)) return;
  const container = navigator.serviceWorker;
  container
    .register('/sw.js')
    .then((registration) => {
      watchForUpdates(registration, container, {
        document,
        reload: () => {
          window.location.reload();
        },
        now: () => Date.now(),
      });
    })
    .catch((error: unknown) => {
      telemetry.captureError(toAppError(error), { source: 'service-worker' });
    });
}
