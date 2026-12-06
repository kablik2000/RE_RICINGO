import { fireEvent, screen } from '@testing-library/react-native';

import { t } from '@/core/i18n';
import { renderWithProviders } from '@/testing/render-with-providers';

import { AppUpdateCard } from './app-update-card';
import {
  resetAppUpdateForTests,
  UPDATE_CHECK_INTERVAL_MS,
  type UpdateRegistration,
  type UpdateWorker,
  watchForUpdates,
} from './app-update';

class FakeWorker extends EventTarget implements UpdateWorker {
  state = 'installing';
  readonly postMessage = jest.fn();

  becomeInstalled() {
    this.state = 'installed';
    this.dispatchEvent(new Event('statechange'));
  }
}

class FakeRegistration extends EventTarget implements UpdateRegistration {
  installing: FakeWorker | null = null;
  waiting: FakeWorker | null = null;
  readonly update = jest.fn(() => Promise.resolve());

  findUpdate(): FakeWorker {
    const worker = new FakeWorker();
    this.installing = worker;
    this.dispatchEvent(new Event('updatefound'));
    return worker;
  }
}

class FakeContainer extends EventTarget {
  constructor(public controller: unknown) {
    super();
  }
}

class FakeDocument extends EventTarget {
  visibilityState = 'visible';

  show() {
    this.visibilityState = 'visible';
    this.dispatchEvent(new Event('visibilitychange'));
  }
}

function setUp({
  controller = {},
  waiting = null,
}: { controller?: unknown; waiting?: FakeWorker | null } = {}) {
  const registration = new FakeRegistration();
  registration.waiting = waiting;
  const container = new FakeContainer(controller);
  const document = new FakeDocument();
  const reload = jest.fn();
  let now = 0;
  watchForUpdates(registration, container, { document, reload, now: () => now });
  return {
    registration,
    container,
    document,
    reload,
    advance(ms: number) {
      now += ms;
    },
  };
}

describe('app update (web app)', () => {
  afterEach(() => {
    resetAppUpdateForTests();
  });

  it('shows nothing while there is no new version', async () => {
    setUp();
    await renderWithProviders(<AppUpdateCard />);

    expect(screen.queryByText(t('pwa.update.title'))).not.toBeOnTheScreen();
  });

  it('offers a new version once it is downloaded, and switches to it on "Aktualizovat"', async () => {
    const { registration, container, reload } = setUp();
    await renderWithProviders(<AppUpdateCard />);

    const worker = registration.findUpdate();
    expect(screen.queryByText(t('pwa.update.title'))).not.toBeOnTheScreen();
    worker.becomeInstalled();

    expect(await screen.findByText(t('pwa.update.title'))).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: t('pwa.update.action') }));
    expect(worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(reload).not.toHaveBeenCalled();

    // The new version took over: the app loads its files.
    container.dispatchEvent(new Event('controllerchange'));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('offers a version that was already waiting when the app started', async () => {
    setUp({ waiting: new FakeWorker() });
    await renderWithProviders(<AppUpdateCard />);

    expect(await screen.findByText(t('pwa.update.title'))).toBeOnTheScreen();
  });

  it('treats the very first install as no update and never reloads by itself', async () => {
    const { registration, container, reload } = setUp({ controller: null });
    await renderWithProviders(<AppUpdateCard />);

    registration.findUpdate().becomeInstalled();
    container.dispatchEvent(new Event('controllerchange'));

    expect(screen.queryByText(t('pwa.update.title'))).not.toBeOnTheScreen();
    expect(reload).not.toHaveBeenCalled();
  });

  it('hides the notice on "Později" until the next start', async () => {
    const { registration } = setUp();
    await renderWithProviders(<AppUpdateCard />);
    registration.findUpdate().becomeInstalled();

    await fireEvent.press(await screen.findByRole('button', { name: t('pwa.update.later') }));

    expect(screen.queryByText(t('pwa.update.title'))).not.toBeOnTheScreen();
  });

  it('looks for a new version when the app comes back after a while', () => {
    const { registration, document, advance } = setUp();

    document.show();
    expect(registration.update).not.toHaveBeenCalled();

    advance(UPDATE_CHECK_INTERVAL_MS);
    document.show();
    document.show();
    expect(registration.update).toHaveBeenCalledTimes(1);
  });
});
