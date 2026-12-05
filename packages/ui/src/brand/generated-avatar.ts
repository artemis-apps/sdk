import BoringAvatar from 'boring-avatars';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

/**
 * Avatar palette: the six colours of the platform palette in bright-but-soft mid tones, so
 * avatars stay on brand, friendly, and easy to tell apart. `beam` paints the face in one
 * colour on a background of another and draws the features in black or white by contrast,
 * so every pair stays readable.
 * Hex values, because boring-avatars computes contrasts from them.
 */
export const AVATAR_PALETTE: readonly string[] = [
  '#6f9cf2', // blue
  '#5cc08a', // green
  '#a88bf0', // violet
  '#f5c84c', // yellow
  '#f39a5b', // orange
  '#ef7a7a', // red
];

/**
 * The generated face of a seed as an SVG document, the one `EntityAvatar` draws: for servers
 * that hand avatars to clients without the design system (the core's PNG avatars).
 */
export function generatedAvatarSvg(seed: string, size: number): string {
  const markup = renderToStaticMarkup(
    createElement(BoringAvatar, { name: seed, size, variant: 'beam', colors: [...AVATAR_PALETTE] }),
  );
  return markup.includes('xmlns=')
    ? markup
    : markup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
}
