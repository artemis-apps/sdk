import { APP_PROTOCOL_PATHS } from '@ismou-workspace/contracts';
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';

/** Browsers of every account load it (the core's app switcher): cached, but not forever. */
const ICON_CACHE = 'public, max-age=86400';
/** The SVG is an image: if opened as a document, nothing in it may run or load. */
const ICON_CONTENT_SECURITY_POLICY = "default-src 'none'; style-src 'unsafe-inline'";

export interface AppIconRoutesOptions {
  /** SVG document; `undefined` when the app has no icon. */
  icon: string | undefined;
}

/** The app's icon, at the path every app shares (`APP_PROTOCOL_PATHS.icon`). */
export function createAppIconRoutes({ icon }: AppIconRoutesOptions) {
  return new Hono().get(APP_PROTOCOL_PATHS.icon, (context) => {
    if (icon === undefined) throw new HTTPException(404, { message: 'This app has no icon.' });
    context.header('Content-Type', 'image/svg+xml; charset=utf-8');
    context.header('Cache-Control', ICON_CACHE);
    context.header('Content-Security-Policy', ICON_CONTENT_SECURITY_POLICY);
    return context.body(icon);
  });
}
