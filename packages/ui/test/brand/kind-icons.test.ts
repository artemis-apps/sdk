import { describe, expect, it } from 'vitest';
import { PALETTE_TEXTURE_HEX } from '../../src/brand/app-brands.ts';
import {
  FILE_ICON_DEFINITIONS,
  FILE_ICONS,
  FILE_KIND_ICONS,
  FILE_KINDS,
  fileIconSvg,
  isFileKind,
  kindIconSvg,
} from '../../src/brand/kind-icons.ts';

describe('file icons', () => {
  it.each(FILE_ICONS)(
    'draws the %s icon as a white glyph on a rounded tile of its colour',
    (icon) => {
      const svg = new DOMParser().parseFromString(fileIconSvg(icon), 'image/svg+xml');
      const { title, colors } = FILE_ICON_DEFINITIONS[icon];

      expect(svg.querySelector('parsererror')).toBeNull();
      expect(svg.querySelector('title')?.textContent).toBe(title);
      expect(svg.querySelector('clipPath rect')?.getAttribute('rx')).toBe('5.5');
      const stops = [...svg.querySelectorAll('stop')].map((stop) =>
        stop.getAttribute('stop-color'),
      );
      expect(stops).toEqual([colors.light, colors.dark]);
      expect(svg.querySelector('feTurbulence')).not.toBeNull();
      const glyph = [...svg.documentElement.children].slice(3);
      expect(glyph.length).toBeGreaterThan(0);
      for (const shape of glyph) {
        expect([shape.getAttribute('fill'), shape.getAttribute('stroke')]).toContain('#fff');
      }
    },
  );

  // The shipped files are generated: `pnpm --filter @ismou-workspace/ui test -u` writes them again.
  it.each(FILE_ICONS)('ships file-icons/%s.svg in sync with its definition', async (icon) => {
    await expect(fileIconSvg(icon)).toMatchFileSnapshot(`../../src/brand/file-icons/${icon}.svg`);
  });

  it('serves each kind the same icon as the one drawn for it', () => {
    for (const kind of FILE_KINDS) expect(kindIconSvg(kind)).toBe(fileIconSvg(kind));
  });

  it('paints each kind the colour people know it by', () => {
    expect(FILE_KIND_ICONS.document.colors).toBe(PALETTE_TEXTURE_HEX.blue);
    expect(FILE_KIND_ICONS.spreadsheet.colors).toBe(PALETTE_TEXTURE_HEX.green);
    expect(FILE_KIND_ICONS.presentation.colors).toBe(PALETTE_TEXTURE_HEX.orange);
    expect(FILE_KIND_ICONS.form.colors).toBe(PALETTE_TEXTURE_HEX.violet);
    expect(FILE_KIND_ICONS.pdf.colors).toBe(PALETTE_TEXTURE_HEX.red);
    expect(FILE_KIND_ICONS.diagram.colors).toBe(PALETTE_TEXTURE_HEX.cyan);
    const palette = Object.values(PALETTE_TEXTURE_HEX).map(({ light }) => light);
    expect(palette).not.toContain(FILE_KIND_ICONS.markdown.colors.light);
  });

  it('knows its kinds', () => {
    expect(isFileKind('spreadsheet')).toBe(true);
    expect(isFileKind('folder')).toBe(false);
  });
});
