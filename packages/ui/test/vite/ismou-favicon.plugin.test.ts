import type { HtmlTagDescriptor, Plugin, ResolvedConfig } from 'vite';
import { describe, expect, it, vi } from 'vitest';
import type { AppBrand } from '../../src/brand/app-brands.ts';
import { appFaviconSvg } from '../../src/brand/app-brands.ts';
import { ismouFavicon, readAppFavicon } from '../../src/vite/ismou-favicon.plugin.ts';

/** Calls a plugin hook, whether it is a function or an `{ handler }` object. */
function call(hook: unknown, context: unknown, ...args: unknown[]): unknown {
  const handler = (typeof hook === 'function' ? hook : (hook as { handler: unknown }).handler) as (
    ...args: unknown[]
  ) => unknown;
  return handler.apply(context, args);
}

function resolved(brand: AppBrand, base = '/', assetsDir = 'assets'): Plugin {
  const plugin = ismouFavicon(brand);
  call(plugin.configResolved, undefined, { base, build: { assetsDir } } as ResolvedConfig);
  return plugin;
}

function tags(plugin: Plugin): HtmlTagDescriptor[] {
  return call(plugin.transformIndexHtml, undefined, '<html></html>') as HtmlTagDescriptor[];
}

describe('ismouFavicon', () => {
  it('links the hashed favicon from index.html', () => {
    const [tag, ...others] = tags(resolved('contacts'));

    expect(others).toHaveLength(0);
    expect(tag).toMatchObject({ tag: 'link', injectTo: 'head' });
    expect(tag?.attrs).toMatchObject({ rel: 'icon', type: 'image/svg+xml' });
    expect(tag?.attrs?.href).toMatch(/^\/assets\/favicon-contacts-[0-9a-f]{8}\.svg$/);
  });

  it('emits the linked file on build, under the base and assets directory', () => {
    const plugin = resolved('contacts', '/contacts/', 'static');
    const emitFile = vi.fn();

    call(plugin.generateBundle, { emitFile });

    expect(emitFile).toHaveBeenCalledWith({
      type: 'asset',
      fileName: expect.stringMatching(/^static\/favicon-contacts-[0-9a-f]{8}\.svg$/),
      source: readAppFavicon('contacts'),
    });
    expect(tags(plugin)[0]?.attrs?.href).toBe(`/contacts/${emitFile.mock.calls[0]?.[0].fileName}`);
  });

  it('gives each app its own file', () => {
    expect(tags(resolved('core'))[0]?.attrs?.href).not.toBe(
      tags(resolved('contacts'))[0]?.attrs?.href,
    );
  });
});

describe('readAppFavicon', () => {
  it('reads the shipped favicon of the brand', () => {
    expect(readAppFavicon('admin').trim()).toBe(appFaviconSvg('admin'));
  });
});
