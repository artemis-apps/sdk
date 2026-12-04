import type { ApiErrorBody } from '@ismou-workspace/contracts';
import type { ErrorHandler, NotFoundHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { Logger } from './logger.ts';

/**
 * Serializes every error as `ApiErrorBody`; unexpected errors are logged (to `logger`, or the
 * console without one) and hidden.
 */
export function createErrorHandler(logger?: Logger): ErrorHandler {
  return (error, context) => {
    if (error instanceof HTTPException) {
      const body: ApiErrorBody = { error: { message: error.message } };
      return context.json(body, error.status);
    }
    if (logger) {
      logger.error(
        { err: error, method: context.req.method, path: context.req.path },
        'Unexpected server error',
      );
    } else {
      console.error(error);
    }
    const body: ApiErrorBody = { error: { message: 'Unexpected server error.' } };
    return context.json(body, 500);
  };
}

export const handleError: ErrorHandler = createErrorHandler();

export const handleNotFound: NotFoundHandler = (context) => {
  const body: ApiErrorBody = {
    error: { message: `No route for ${context.req.method} ${context.req.path}.` },
  };
  return context.json(body, 404);
};
