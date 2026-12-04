#!/usr/bin/env node
/**
 * Sets the version of every package of the SDK: they are released together, at one version.
 *
 * Usage: pnpm version:set 0.2.0
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [version] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version ?? '')) {
  console.error('Usage: pnpm version:set <version> (e.g. 0.2.0)');
  process.exit(1);
}

for (const name of await readdir('packages')) {
  const file = join('packages', name, 'package.json');
  const manifest = JSON.parse(await readFile(file, 'utf8'));
  manifest.version = version;
  await writeFile(file, `${JSON.stringify(manifest, null, 2)}\n`);
  console.info(`${manifest.name} ${version}`);
}
