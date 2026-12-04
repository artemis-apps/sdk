import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { serveStatic } from '@hono/node-server/serve-static';
import type { Env, Hono } from 'hono';

export interface SinglePageAppOptions {
  /** Directory holding the built web client (`index.html` + `assets/`). */
  root: string;
  /** Path prefixes owned by the server: never answered with `index.html`. */
  serverPrefixes: readonly string[];
  /**
   * The base path the app lives under (`/apps/drive`), `''` at the root. `index.html` gets a
   * `<base>` naming it: the client's relative asset addresses, its router and its API calls
   * resolve against it.
   */
  basePath?: string;
}

/** `index.html` with a `<base>` pointing at the app's root, first in its `<head>`. */
export function withBaseElement(indexHtml: string, basePath: string): string {
  return indexHtml.replace(/<head(\s[^>]*)?>/i, (head) => `${head}<base href="${basePath}/" />`);
}

const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';

/**
 * Serves a Vite build: fingerprinted assets are cached forever,
 * every other GET falls back to `index.html` for client-side routing.
 */
export function mountSinglePageApp<AppEnv extends Env>(
  app: Hono<AppEnv>,
  { root, serverPrefixes, basePath = '' }: SinglePageAppOptions,
) {
  const indexPath = join(root, 'index.html');
  if (!existsSync(indexPath)) {
    console.warn(`Web client not found at ${indexPath}: only the API is served.`);
    return;
  }
  const indexHtml = withBaseElement(readFileSync(indexPath, 'utf8'), basePath);
  /** A request's path from the app's root: the app may be mounted under its base path. */
  const pathOf = (path: string) => path.slice(basePath.length) || '/';
  const isServerPath = (path: string) =>
    serverPrefixes.some((prefix) => pathOf(path).startsWith(prefix));

  app.use(
    '/assets/*',
    serveStatic({
      root,
      rewriteRequestPath: pathOf,
      onFound: (_path, context) => context.header('Cache-Control', IMMUTABLE_CACHE),
    }),
  );
  const serveRootFile = serveStatic({ root, rewriteRequestPath: pathOf });
  /** `index.html` itself (the root asks for it): always with its `<base>`, never the raw file. */
  const isIndex = (path: string) => ['/', '/index.html'].includes(pathOf(path));
  app.get('*', async (context, next) => {
    if (isServerPath(context.req.path)) return next();
    const file = isIndex(context.req.path)
      ? undefined
      : await serveRootFile(context, async () => {});
    if (file) return file;
    context.header('Cache-Control', 'no-cache');
    return context.html(indexHtml);
  });
}
