import { describe, expect, it } from 'vitest';
import { AVATAR_PALETTE, generatedAvatarSvg } from '../../src/brand/generated-avatar.ts';

describe('generatedAvatarSvg', () => {
  it('is a standalone SVG document of the asked size', () => {
    const svg = generatedAvatarSvg('a-seed', 128);
    expect(svg).toMatch(/^<svg /);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain('width="128"');
  });

  it('draws the same face for the same seed, in the palette', () => {
    const svg = generatedAvatarSvg('a-seed', 64);
    expect(generatedAvatarSvg('a-seed', 64)).toBe(svg);
    expect(generatedAvatarSvg('another-seed', 64)).not.toBe(svg);
    expect(AVATAR_PALETTE.some((color) => svg.includes(color))).toBe(true);
  });
});
