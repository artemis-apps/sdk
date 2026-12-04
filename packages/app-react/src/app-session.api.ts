import {
  APP_PROTOCOL_PATHS,
  AppSessionStateSchema,
  SignOutResponseSchema,
} from '@ismou-workspace/contracts';
import { fetchJson } from '@ismou-workspace/web-kit';

export function fetchAppSessionState(signal?: AbortSignal) {
  return fetchJson(APP_PROTOCOL_PATHS.session, AppSessionStateSchema, { signal });
}

export function signOut() {
  return fetchJson(APP_PROTOCOL_PATHS.signOut, SignOutResponseSchema, { method: 'POST' });
}
