import { describe, expect, it } from 'vitest';
import { phosphorIcons } from '../../src/vite/phosphor-icons.plugin.ts';

function transform(code: string, id = '/app/src/page.tsx') {
  const plugin = phosphorIcons();
  const hook = plugin.transform;
  const handler = typeof hook === 'function' ? hook : hook?.handler;
  // biome-ignore lint/suspicious/noExplicitAny: the hook uses neither its `this` nor its options.
  const result = handler?.call({} as any, code, id, {} as any);
  return result && typeof result === 'object' && 'code' in result ? result.code : result;
}

describe('phosphorIcons', () => {
  it('imports each icon from its own module, on the same line', () => {
    const code = "import { FolderIcon, XIcon as Close } from '@phosphor-icons/react';\nrender();";

    expect(transform(code)).toBe(
      "import { FolderIcon as FolderIcon } from '@phosphor-icons/react/dist/csr/Folder'; " +
        "import { XIcon as Close } from '@phosphor-icons/react/dist/csr/X';\nrender();",
    );
  });

  it('keeps an import naming something it does not know', () => {
    const code = "import { FolderIcon, NotAnIcon } from '@phosphor-icons/react';";

    expect(transform(code)).toBeNull();
  });

  it('leaves dependencies alone, and runs in development only', () => {
    const code = "import { FolderIcon } from '@phosphor-icons/react';";

    expect(transform(code, '/app/node_modules/lib/index.js')).toBeNull();
    expect(phosphorIcons().apply).toBe('serve');
  });
});
