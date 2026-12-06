import { useSyncExternalStore } from 'react';

/**
 * A new version of the web app that is downloaded and ready (ADR-0019). The service worker keeps
 * it waiting until the app is closed; the student can also take it at once ("Aktualizovat"),
 * which reloads the app. Lessons, progress and the session live outside the worker's cache, so
 * nothing is lost. Native apps never have one.
 */
export interface AppUpdate {
  /** A new version is downloaded and waits. */
  readonly ready: boolean;
  /** Switches to the new version and reloads the app. */
  readonly apply: () => void;
  /** Hides the notice until the next start; the new version still comes then. */
  readonly dismiss: () => void;
}

/** The parts of the browser's service worker API this module uses (fakes in tests). */
export interface UpdateRegistration extends EventTarget {
  readonly installing: UpdateWorker | null;
  readonly waiting: UpdateWorker | null;
  update(): Promise<unknown>;
}
export interface UpdateWorker extends EventTarget {
  readonly state: string;
  postMessage(message: unknown): void;
}
export interface UpdateContainer extends EventTarget {
  readonly controller: unknown;
}
export interface UpdateEnvironment {
  /** Fires `visibilitychange` when the app comes back to the screen. */
  readonly document: EventTarget & { readonly visibilityState: string };
  reload(): void;
  now(): number;
}

/** A student who keeps the app open for days still gets a check when coming back to it. */
export const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000;

let waiting: UpdateWorker | null = null;
let dismissed = false;
let applying = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => {
    listener();
  });
}

function offer(worker: UpdateWorker) {
  waiting = worker;
  notify();
}

/**
 * Watches a registered service worker for a new version. Called once at start by
 * `registerServiceWorker` on the web.
 */
export function watchForUpdates(
  registration: UpdateRegistration,
  container: UpdateContainer,
  environment: UpdateEnvironment,
): void {
  // Without a controller this is the first install, not an update.
  if (registration.waiting && container.controller) offer(registration.waiting);

  registration.addEventListener('updatefound', () => {
    const worker = registration.installing;
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && container.controller) offer(worker);
    });
  });

  // The new version took over at the student's request: load its files.
  container.addEventListener('controllerchange', () => {
    if (!applying) return;
    applying = false;
    environment.reload();
  });

  // The browser looks for a new version whenever the app is opened; an app left open (on an
  // iPhone it stays in the background for days) is checked when it comes back.
  let lastCheck = environment.now();
  environment.document.addEventListener('visibilitychange', () => {
    if (environment.document.visibilityState !== 'visible') return;
    if (environment.now() - lastCheck < UPDATE_CHECK_INTERVAL_MS) return;
    lastCheck = environment.now();
    // Offline the check fails; the next return to the app tries again.
    registration.update().catch(() => undefined);
  });
}

function applyUpdate() {
  if (!waiting) return;
  applying = true;
  waiting.postMessage({ type: 'SKIP_WAITING' });
}

function dismissUpdate() {
  dismissed = true;
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const isReady = () => waiting !== null && !dismissed;

export function useAppUpdate(): AppUpdate {
  const ready = useSyncExternalStore(subscribe, isReady, isReady);
  return { ready, apply: applyUpdate, dismiss: dismissUpdate };
}

/** Test helper: forgets any offered update. */
export function resetAppUpdateForTests(): void {
  waiting = null;
  dismissed = false;
  applying = false;
  notify();
}
