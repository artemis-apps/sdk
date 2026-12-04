import { ApiErrorBodySchema } from '@ismou-workspace/contracts';
import type { z } from 'zod';
import { appPath } from './app-path.ts';
import { ApiError, UnexpectedResponseError } from './fetch-json.ts';

export interface UploadOptions {
  /** Called as the body goes out, with the share sent so far (0 to 1). */
  onProgress?: (sent: number) => void;
  signal?: AbortSignal;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * POSTs a multipart form and validates the JSON answer with a contract schema, like `fetchJson`,
 * reporting how much of the body was sent: `fetch` can't tell, `XMLHttpRequest` can.
 */
export function uploadForm<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  form: FormData,
  { onProgress, signal }: UploadOptions = {},
): Promise<z.output<Schema>> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', appPath(path));
    request.withCredentials = true;
    request.setRequestHeader('Accept', 'application/json');
    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    });
    request.addEventListener('load', () => {
      const body = parseJson(request.responseText);
      if (request.status < 200 || request.status >= 300) {
        const error = ApiErrorBodySchema.safeParse(body);
        reject(
          new ApiError(
            request.status,
            error.success
              ? error.data.error.message
              : `Request failed with status ${request.status}.`,
          ),
        );
        return;
      }
      const parsed = schema.safeParse(body);
      if (parsed.success) {
        resolve(parsed.data);
        return;
      }
      console.error(`Unexpected response from ${path}`, parsed.error.issues);
      reject(new UnexpectedResponseError(path));
    });
    request.addEventListener('error', () =>
      reject(new ApiError(0, 'The upload failed: check your connection and try again.')),
    );
    request.addEventListener('abort', () =>
      reject(signal?.reason ?? new DOMException('The upload was cancelled.', 'AbortError')),
    );
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    signal?.addEventListener('abort', () => request.abort(), { once: true });
    request.send(form);
  });
}
