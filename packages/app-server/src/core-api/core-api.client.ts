import { HTTPException } from 'hono/http-exception';
import type { EnrollmentService } from '../enrollment/enrollment.service.ts';
import type { PlatformConfig } from '../platform.config.ts';
import type { AppSession } from '../session/app-session.repository.ts';
import type { SessionService } from '../session/session.service.ts';

/** The core answers within this delay, or the request fails (unless the caller gives a signal). */
const CORE_REQUEST_TIMEOUT_MS = 30_000;

export interface CoreApiClientOptions {
  config: PlatformConfig;
  enrollment: Pick<EnrollmentService, 'appToken' | 'renewAppToken'>;
  sessionService: Pick<SessionService, 'renew'>;
}

const signInRequired = () => new HTTPException(401, { message: 'Sign in to continue.' });

/**
 * The app's server calling the core's API, with a bearer token: its own (`client_credentials`)
 * or an account's. A token the core refuses before its expiry is renewed once.
 */
export function createCoreApiClient({ config, enrollment, sessionService }: CoreApiClientOptions) {
  async function send(path: string, token: string, init: RequestInit): Promise<Response> {
    const headers = new Headers(init.headers);
    headers.set('authorization', `Bearer ${token}`);
    if (!headers.has('accept')) headers.set('accept', 'application/json');
    try {
      return await (config.fetch ?? fetch)(new URL(path, config.coreUrl), {
        ...init,
        headers,
        redirect: 'error',
        // A caller expecting a longer answer (a preview the core waits for) gives its own signal.
        signal: init.signal ?? AbortSignal.timeout(CORE_REQUEST_TIMEOUT_MS),
      });
    } catch {
      throw new HTTPException(502, { message: 'The core is unreachable.' });
    }
  }

  return {
    /** As the app itself: its files, its activity reports, a provider's `server` actions. */
    async asApp(path: string, init: RequestInit = {}): Promise<Response> {
      const token = await enrollment.appToken();
      if (!token) throw new HTTPException(409, { message: 'This app is not enrolled.' });
      const response = await send(path, token, init);
      if (response.status !== 401) return response;
      const renewed = await enrollment.renewAppToken(token);
      if (!renewed) throw new HTTPException(409, { message: 'This app is not enrolled.' });
      return send(path, renewed, init);
    },

    /**
     * With a token the app holds apart from any session (an entity grant), as it is: a 401 means
     * it expired, and nothing renews it.
     */
    withToken(accessToken: string, path: string, init: RequestInit = {}): Promise<Response> {
      return send(path, accessToken, init);
    },

    /** On behalf of the session's account: the relay (entities, entity types, directory, launcher). */
    async forAccount(session: AppSession, path: string, init: RequestInit = {}): Promise<Response> {
      const response = await send(path, session.accessToken, init);
      if (response.status !== 401) return response;
      const renewed = await sessionService.renew(session);
      if (!renewed) throw signInRequired();
      const retried = await send(path, renewed.accessToken, init);
      if (retried.status === 401) throw signInRequired();
      return retried;
    },
  };
}

export type CoreApiClient = ReturnType<typeof createCoreApiClient>;
