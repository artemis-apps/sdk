/// <reference types="node" />
// Vite loads its config's dependencies with plain Node (type stripping, no bundling): this
// entry must not import sibling modules at runtime. It reads the shipped favicon files
// (kept in sync with `brand/app-brands.ts` by a test) and imports types only.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { HtmlTagDescriptor, Plugin } from 'vite';
import type { AppBrand } from '../brand/app-brands.ts';

/** A short content hash (FNV-1a), so a changed favicon gets a new URL. */
function contentHash(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/** The brand's favicon, as shipped in `src/brand/favicons/`. */
export function readAppFavicon(brand: AppBrand): string {
  return readFileSync(join(import.meta.dirname, '..', 'brand', 'favicons', `${brand}.svg`), 'utf8');
}

/**
 * Gives a web client its app's favicon: emits the brand SVG as a hashed asset on build, serves
 * it in development, and injects the `<link rel="icon">` into `index.html`. Use it in the app's
 * `vite.config.ts`: `plugins: [react(), tailwindcss(), ismouFavicon('contacts')]`.
 */
export function ismouFavicon(brand: AppBrand): Plugin {
  let base = '/';
  let assetsDir = 'assets';

  /** The favicon as shipped now, under a name of its content: read again whenever asked. */
  function current() {
    const source = readAppFavicon(brand);
    const name = `favicon-${brand}-${contentHash(source)}.svg`;
    return { source, fileName: assetsDir ? `${assetsDir}/${name}` : name };
  }

  return {
    name: 'ismou-favicon',
    configResolved(config) {
      base = config.base;
      assetsDir = config.build.assetsDir;
    },
    configureServer(server) {
      // Read at each request: a redrawn mark shows at the next page load, without a restart.
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split('?')[0] ?? '';
        if (!path.startsWith(`/${assetsDir ? `${assetsDir}/` : ''}favicon-${brand}-`))
          return next();
        const { source, fileName } = current();
        if (path !== `/${fileName}`) return next();
        response.setHeader('Content-Type', 'image/svg+xml');
        response.end(source);
      });
    },
    generateBundle() {
      const { source, fileName } = current();
      this.emitFile({ type: 'asset', fileName, source });
    },
    transformIndexHtml(): HtmlTagDescriptor[] {
      return [
        {
          tag: 'link',
          attrs: { rel: 'icon', type: 'image/svg+xml', href: `${base}${current().fileName}` },
          injectTo: 'head',
        },
      ];
    },
  };
}
