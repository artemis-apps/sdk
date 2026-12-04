import { ApiErrorBodySchema } from '@ismou-workspace/contracts';
import type { z } from 'zod';
import { appPath } from './app-path.ts';

/** A non-2xx response of a platform API, carrying the message of its `ApiErrorBody`. */
export class ApiError extends Error {
  override readonly name = 'ApiError';
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  method?: HttpMethod;
  /** Serialized as JSON; `FormData` is sent as is (multipart, the browser sets the boundary). */
  body?: unknown;
  signal?: AbortSignal;
}

function encodeBody(body: unknown, headers: Headers): BodyInit | undefined {
  if (body === undefined) return undefined;
  if (body instanceof FormData) return body;
  headers.set('Content-Type', 'application/json');
  return JSON.stringify(body);
}

async function send(path: string, { method = 'GET', body, signal }: RequestOptions) {
  const headers = new Headers({ Accept: 'application/json' });

  const response = await fetch(appPath(path), {
    method,
    headers,
    body: encodeBody(body, headers),
    credentials: 'same-origin',
    signal,
  });
  if (!response.ok) throw await readApiError(response);
  return response;
}

/**
 * The failure a non-2xx response carries: its `ApiErrorBody` message, or a plain one when it
 * has none. For calls made with `fetch` directly (a file's bytes, an upload's progress).
 */
export async function readApiError(response: Response): Promise<ApiError> {
  const parsed = ApiErrorBodySchema.safeParse(await response.json().catch(() => null));
  const message = parsed.success
    ? parsed.data.error.message
    : `Request failed with status ${response.status}.`;
  return new ApiError(response.status, message);
}

/** Calls a JSON endpoint and validates its response with a contract schema. */
export async function fetchJson<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  options: RequestOptions = {},
): Promise<z.output<Schema>> {
  const response = await send(path, options);
  const parsed = schema.safeParse(await response.json());
  if (parsed.success) return parsed.data;
  // The server and this client disagree on the contract (usually a deploy skew): a bug, not
  // something the person can act on. Details go to the console, the screen gets a plain message.
  console.error(`Unexpected response from ${path}`, parsed.error.issues);
  throw new UnexpectedResponseError(path);
}

/** A 2xx response whose body does not match the contract the client was built with. */
export class UnexpectedResponseError extends Error {
  override readonly name = 'UnexpectedResponseError';
  readonly path: string;

  constructor(path: string) {
    super('The server sent an unexpected response. Reload the page and try again.');
    this.path = path;
  }
}

/** Calls an endpoint that answers `204 No Content`; any response body is ignored. */
export async function fetchNoContent(path: string, options: RequestOptions = {}): Promise<void> {
  await send(path, options);
}
