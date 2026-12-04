import {
  APP_PROTOCOL_PATHS,
  type AppManifest,
  type AppSessionState,
} from '@ismou-workspace/contracts';
import { createQueryClient, navigateToUrl } from '@ismou-workspace/web-kit';
import { stubFetch } from '@ismou-workspace/web-kit/testing';
import { QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PlatformProvider } from '../src/platform-provider.tsx';
import { useAppSession, useHasPermission } from '../src/use-app-session.ts';

vi.mock('@ismou-workspace/web-kit', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@ismou-workspace/web-kit')>()),
  navigateToUrl: vi.fn(),
}));

function SessionSummary() {
  const { account } = useAppSession();
  const canWrite = useHasPermission('directory:read');
  return (
    <p>
      {account.name} {canWrite ? 'can write' : 'read only'}
    </p>
  );
}

function renderWithSession(session: AppSessionState) {
  stubFetch({ [`GET ${APP_PROTOCOL_PATHS.session}`]: () => Response.json(session) });
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <PlatformProvider>
        <SessionSummary />
      </PlatformProvider>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.mocked(navigateToUrl).mockClear();
});

describe('PlatformProvider', () => {
  it('renders its children with the authenticated session', async () => {
    renderWithSession({
      status: 'authenticated',
      appId: 'contacts',
      account: {
        id: '1f0c6a52-8a39-4c43-9d55-0f6c1b0e2a11',
        email: 'ada@example.com',
        name: 'Ada Lovelace',
        avatar: { kind: 'generated', seed: '7b6e2d1c-3f4a-4b5c-8d9e-0a1b2c3d4e5f' },
      },
      permissions: ['account:read'],
      preferences: { locale: 'en' },
      administrator: false,
      coreUrl: 'http://core.test/',
    });

    expect(await screen.findByText('Ada Lovelace read only')).toBeDefined();
  });

  it('redirects to sign in and keeps its children hidden', async () => {
    renderWithSession({ status: 'unauthenticated', signInUrl: APP_PROTOCOL_PATHS.signIn });

    expect(await screen.findByText('Redirecting you to sign in')).toBeDefined();
    expect(screen.queryByText(/Ada/)).toBeNull();
    await waitFor(() =>
      expect(navigateToUrl).toHaveBeenCalledWith(
        `${window.location.origin}${APP_PROTOCOL_PATHS.signIn}?return_to=%2F`,
      ),
    );
  });

  it('links an unenrolled app to its review in the core, its manifest shown too', async () => {
    const manifest: AppManifest = {
      id: 'contacts',
      name: 'Contacts',
      permissions: ['account:read'],
      url: 'http://contacts.test',
      types: [],
      provides: {},
      jwks: {
        keys: [{ kty: 'EC', crv: 'P-256', x: 'x', y: 'y', kid: 'key', alg: 'ES256', use: 'sig' }],
      },
    };
    renderWithSession({ status: 'unenrolled', coreUrl: 'http://core.test', manifest });

    expect(await screen.findByText('This application is not enrolled yet')).toBeDefined();
    expect(screen.getByText(/"provides": \{/)).toBeDefined();
    expect(screen.getByRole('link', { name: 'Enroll it' }).getAttribute('href')).toBe(
      'http://core.test/admin/apps?enroll=http%3A%2F%2Fcontacts.test',
    );
    expect(navigateToUrl).not.toHaveBeenCalled();
  });

  it('offers to try again when the app server is unreachable', async () => {
    stubFetch({
      [`GET ${APP_PROTOCOL_PATHS.session}`]: () =>
        Response.json({ error: { message: 'Service unavailable.' } }, { status: 503 }),
    });
    const queryClient = createQueryClient();
    queryClient.setQueryDefaults([], { retry: false });
    render(
      <QueryClientProvider client={queryClient}>
        <PlatformProvider>
          <SessionSummary />
        </PlatformProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Unable to reach the application')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeDefined();
  });
});
