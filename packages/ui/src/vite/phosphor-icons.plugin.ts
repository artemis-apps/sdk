/// <reference types="node" />
// Vite loads its config's dependencies with plain Node (type stripping, no bundling): this
// entry imports nothing but Node and types.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';

const PACKAGE = '@phosphor-icons/react';

/** `import { A, B as C } from '@phosphor-icons/react'`, the types already stripped. */
const BARREL_IMPORT = /import\s*\{([^}]*)\}\s*from\s*["']@phosphor-icons\/react["'];?/g;

/** One line of the package's barrel: `import { Folder as x, FolderIcon as y } from "./csr/Folder.es.js";` */
const BARREL_LINE = /import\s*\{([^}]*)\}\s*from\s*"\.\/((?:csr|lib)\/[^"]+)\.es\.js"/g;

/** Where each name of the package comes from, as a deep import its `exports` allow. */
function readModulesByName(): Map<string, string> {
  const entry = createRequire(import.meta.url).resolve(PACKAGE);
  const barrel = readFileSync(join(dirname(entry), 'index.es.js'), 'utf8');
  const modules = new Map<string, string>();
  for (const [, names = '', path = ''] of barrel.matchAll(BARREL_LINE)) {
    for (const name of names.split(',')) {
      const exported = name.trim().split(/\s+as\s+/)[0];
      if (exported) modules.set(exported, `${PACKAGE}/dist/${path}`);
    }
  }
  return modules;
}

/**
 * Serves only the icons a page uses, in development. Phosphor's barrel pre-bundles into one
 * module of every icon in every weight (megabytes the browser downloads and parses on each
 * load): imports of it become imports of each icon's own module. Builds tree-shake the barrel
 * already, so they are left alone. Use it in the app's `vite.config.ts` plugins.
 */
export function phosphorIcons(): Plugin {
  let modules: Map<string, string> | undefined;
  return {
    name: 'ismou:phosphor-icons',
    apply: 'serve',
    config: () => ({ optimizeDeps: { exclude: [PACKAGE] } }),
    transform(code, id) {
      if (id.includes('/node_modules/') || !code.includes(PACKAGE)) return null;
      modules ??= readModulesByName();
      const byModule = modules;
      const rewritten = code.replace(BARREL_IMPORT, (whole, specifiers: string) => {
        const imports: string[] = [];
        for (const specifier of specifiers.split(',')) {
          const [imported = '', local = imported] = specifier.trim().split(/\s+as\s+/);
          if (!imported) continue;
          const module = byModule.get(imported);
          // A name the map doesn't know keeps the whole import as it was.
          if (!module) return whole;
          imports.push(`import { ${imported} as ${local} } from '${module}';`);
        }
        // On one line, as the import was: the lines below keep their numbers (source maps).
        return imports.join(' ');
      });
      return rewritten === code ? null : { code: rewritten, map: null };
    },
  };
}
