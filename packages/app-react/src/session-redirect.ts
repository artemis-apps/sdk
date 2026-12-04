import { type AppSessionState, RETURN_TO_PARAM } from '@ismou-workspace/contracts';

type CurrentLocation = Pick<Location, 'origin' | 'pathname' | 'search'>;

/**
 * Where the browser must go before the app can render, or `null` when it renders here: once
 * authenticated, or while unenrolled (the app shows its manifest).
 * Sign-in comes back to the current page through `RETURN_TO_PARAM`.
 */
export function sessionRedirectUrl(
  session: AppSessionState,
  location: CurrentLocation,
): string | null {
  switch (session.status) {
    case 'unauthenticated': {
      const url = new URL(session.signInUrl, location.origin);
      url.searchParams.set(RETURN_TO_PARAM, `${location.pathname}${location.search}`);
      return url.href;
    }
    case 'unenrolled':
    case 'authenticated':
      return null;
  }
}
