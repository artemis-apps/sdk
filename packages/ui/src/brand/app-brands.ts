/** The palette of styles.css. An app's primary is one of them (`data-primary`). */
export type PaletteColor = 'blue' | 'cyan' | 'green' | 'violet' | 'yellow' | 'orange' | 'red';

/** The apps that have a brand mark (icon + favicon). */
export type AppBrand =
  | 'core'
  | 'account'
  | 'contacts'
  | 'drive'
  | 'calendar'
  | 'bridge'
  | 'office'
  | 'admin';

export interface AppBrandDefinition {
  /** Name of the mark, used as the favicon's title. */
  title: string;
  /** The app's primary colour: its icon and favicon are painted with it. */
  primary: PaletteColor;
  /**
   * The glyph as SVG markup on a 24px grid, drawn in white: it is used as a mask, so the painted
   * grain shows only where the glyph is.
   */
  glyph: string;
  /**
   * Shapes painted plain white over the textured glyph, e.g. in its cut-outs (SVG markup on the
   * same grid): parts of the mark that read as paper rather than colour.
   */
  inlay?: string;
}

/**
 * The core's mark: a capital A without its crossbar (a Λ), legs 4.5 units thick. Every corner
 * is rounded (quadratic corners): the apex generously, the feet like our controls, the inner
 * notch barely, so the shape stays soft yet crisp at 16px.
 */
const CORE_GLYPH =
  '<path fill="#fff" d="M10.77 4.12Q12 1.6 13.23 4.12L20.99 19.99Q21.6 21.25 20.2 21.25L17.5 21.25Q16.6 21.25 16.2 20.45L12.4 12.88Q12 12.08 11.6 12.88L7.8 20.45Q7.4 21.25 6.5 21.25L3.8 21.25Q2.4 21.25 3.01 19.99Z"/>';

/** The contacts app's mark: a person (round head, shoulders), one solid silhouette. */
const CONTACT_GLYPH =
  '<circle fill="#fff" cx="12" cy="7" r="4.5"/>' +
  '<path fill="#fff" d="M5 21.5A1.75 1.75 0 0 1 3.25 19.75C3.25 15.6 7.15 13.25 12 13.25S20.75 15.6 20.75 19.75A1.75 1.75 0 0 1 19 21.5Z"/>';

/**
 * The account mark: a key, its round bow pierced (even-odd) and its blade carrying two teeth,
 * every corner rounded like the other glyphs. Drawn level, then turned 35° so the blade rises
 * to the right, and nudged back to the centre of the grid.
 */
const ACCOUNT_GLYPH =
  '<g transform="translate(0.3 -0.5) rotate(-35 12 12)">' +
  '<path fill="#fff" fill-rule="evenodd" d="M7.5 6.5A5.5 5.5 0 1 0 7.5 17.5A5.5 5.5 0 1 0 7.5 6.5ZM7.5 10A2 2 0 1 1 7.5 14A2 2 0 1 1 7.5 10Z"/>' +
  '<path fill="#fff" d="M11.5 10.4L20.9 10.4Q22 10.4 22 11.5L22 15.4Q22 16.5 20.9 16.5L20.1 16.5Q19 16.5 19 15.4L19 13.6L18 13.6L18 16.9Q18 18 16.9 18L16.1 18Q15 18 15 16.9L15 13.6L11.5 13.6Z"/>' +
  '</g>';

/** The drive mark: a folder, its tab on the top-left, one solid silhouette. */
const DRIVE_GLYPH =
  '<path fill="#fff" d="M4.25 4.5L8.6 4.5Q9.4 4.5 9.9 5.1L11.2 6.6Q11.6 7 12.2 7L19.75 7Q21.5 7 21.5 8.75L21.5 17.75Q21.5 19.5 19.75 19.5L4.25 19.5Q2.5 19.5 2.5 17.75L2.5 6.25Q2.5 4.5 4.25 4.5Z"/>';

/** The five days of the calendar's page: cut out of its glyph, painted white over it. */
const CALENDAR_DAYS =
  'M6.1 11L7.9 11Q8.5 11 8.5 11.6L8.5 13.4Q8.5 14 7.9 14L6.1 14Q5.5 14 5.5 13.4L5.5 11.6Q5.5 11 6.1 11ZM11.1 11L12.9 11Q13.5 11 13.5 11.6L13.5 13.4Q13.5 14 12.9 14L11.1 14Q10.5 14 10.5 13.4L10.5 11.6Q10.5 11 11.1 11ZM16.1 11L17.9 11Q18.5 11 18.5 11.6L18.5 13.4Q18.5 14 17.9 14L16.1 14Q15.5 14 15.5 13.4L15.5 11.6Q15.5 11 16.1 11ZM6.1 15.5L7.9 15.5Q8.5 15.5 8.5 16.1L8.5 17.9Q8.5 18.5 7.9 18.5L6.1 18.5Q5.5 18.5 5.5 17.9L5.5 16.1Q5.5 15.5 6.1 15.5ZM11.1 15.5L12.9 15.5Q13.5 15.5 13.5 16.1L13.5 17.9Q13.5 18.5 12.9 18.5L11.1 18.5Q10.5 18.5 10.5 17.9L10.5 16.1Q10.5 15.5 11.1 15.5Z';

/**
 * The calendar mark: a page with its two rings, five days cut out of it (even-odd) and painted
 * white (its inlay), corners rounded like the other glyphs.
 */
const CALENDAR_GLYPH =
  `<path fill="#fff" fill-rule="evenodd" d="M5.5 5L18.5 5Q21 5 21 7.5L21 18.5Q21 21 18.5 21L5.5 21Q3 21 3 18.5L3 7.5Q3 5 5.5 5Z${CALENDAR_DAYS}"/>` +
  '<rect fill="#fff" x="6.75" y="1.75" width="2.5" height="5.5" rx="1.25"/>' +
  '<rect fill="#fff" x="14.75" y="1.75" width="2.5" height="5.5" rx="1.25"/>';

/**
 * The bridge mark (the Google bridge, an app linking an outside service): a deck on an arch,
 * its two towers above, every corner rounded like the other glyphs.
 */
const BRIDGE_GLYPH =
  '<rect fill="#fff" x="2.5" y="8.5" width="19" height="3" rx="1.25"/>' +
  '<path fill="#fff" d="M3.75 11.5L20.25 11.5L20.25 19.75Q20.25 21 19 21L17.75 21Q16.5 21 16.5 19.75L16.5 18A4.5 4.5 0 0 0 7.5 18L7.5 19.75Q7.5 21 6.25 21L5 21Q3.75 21 3.75 19.75Z"/>' +
  '<rect fill="#fff" x="5" y="3" width="2.5" height="6" rx="1.25"/>' +
  '<rect fill="#fff" x="16.5" y="3" width="2.5" height="6" rx="1.25"/>';

/**
 * The office mark (the editor of documents, spreadsheets and presentations): a page, three lines
 * of text cut out of it (even-odd), its top corner notched and folded down into the notch.
 */
const OFFICE_GLYPH =
  '<path fill="#fff" fill-rule="evenodd" d="M6.5 2.5L12.25 2.5Q13.25 2.5 13.25 3.5L13.25 7.25Q13.25 8.75 14.75 8.75L18.5 8.75Q19.5 8.75 19.5 9.75L19.5 19.5Q19.5 21.5 17.5 21.5L6.5 21.5Q4.5 21.5 4.5 19.5L4.5 4.5Q4.5 2.5 6.5 2.5ZM8 11.75L16 11.75Q16.75 11.75 16.75 12.5Q16.75 13.25 16 13.25L8 13.25Q7.25 13.25 7.25 12.5Q7.25 11.75 8 11.75ZM8 15L16 15Q16.75 15 16.75 15.75Q16.75 16.5 16 16.5L8 16.5Q7.25 16.5 7.25 15.75Q7.25 15 8 15ZM8 18.25L12.5 18.25Q13.25 18.25 13.25 19Q13.25 19.75 12.5 19.75L8 19.75Q7.25 19.75 7.25 19Q7.25 18.25 8 18.25Z"/>' +
  '<path fill="#fff" d="M14.75 2.9L19.1 7.25L15.5 7.25Q14.75 7.25 14.75 6.5Z"/>';

/**
 * The administration mark: an eight-tooth cog with a round hub hole (even-odd), teeth rounded
 * like the other glyphs. Same visual weight as the Λ and the person.
 */
const ADMIN_GLYPH =
  '<path fill="#fff" fill-rule="evenodd" d="M9.7 4.75Q10.35 4.48 10.4 3.78L10.5 2.5Q10.55 1.8 11.25 1.8L12.75 1.8Q13.45 1.8 13.5 2.5L13.6 3.78Q13.65 4.48 14.3 4.75A7.7 7.7 0 0 1 15.5 5.25Q16.15 5.51 16.68 5.06L17.65 4.22Q18.18 3.76 18.68 4.26L19.74 5.32Q20.24 5.82 19.78 6.35L18.94 7.32Q18.49 7.85 18.75 8.5A7.7 7.7 0 0 1 19.25 9.7Q19.52 10.35 20.22 10.4L21.5 10.5Q22.2 10.55 22.2 11.25L22.2 12.75Q22.2 13.45 21.5 13.5L20.22 13.6Q19.52 13.65 19.25 14.3A7.7 7.7 0 0 1 18.75 15.5Q18.49 16.15 18.94 16.68L19.78 17.65Q20.24 18.18 19.74 18.68L18.68 19.74Q18.18 20.24 17.65 19.78L16.68 18.94Q16.15 18.49 15.5 18.75A7.7 7.7 0 0 1 14.3 19.25Q13.65 19.52 13.6 20.22L13.5 21.5Q13.45 22.2 12.75 22.2L11.25 22.2Q10.55 22.2 10.5 21.5L10.4 20.22Q10.35 19.52 9.7 19.25A7.7 7.7 0 0 1 8.5 18.75Q7.85 18.49 7.32 18.94L6.35 19.78Q5.82 20.24 5.32 19.74L4.26 18.68Q3.76 18.18 4.22 17.65L5.06 16.68Q5.51 16.15 5.25 15.5A7.7 7.7 0 0 1 4.75 14.3Q4.48 13.65 3.78 13.6L2.5 13.5Q1.8 13.45 1.8 12.75L1.8 11.25Q1.8 10.55 2.5 10.5L3.78 10.4Q4.48 10.35 4.75 9.7A7.7 7.7 0 0 1 5.25 8.5Q5.51 7.85 5.06 7.32L4.22 6.35Q3.76 5.82 4.26 5.32L5.32 4.26Q5.82 3.76 6.35 4.22L7.32 5.06Q7.85 5.51 8.5 5.25A7.7 7.7 0 0 1 9.7 4.75ZM15.2 12A3.2 3.2 0 1 0 8.8 12A3.2 3.2 0 1 0 15.2 12Z"/>';

export const APP_BRANDS: Readonly<Record<AppBrand, AppBrandDefinition>> = {
  core: { title: 'Ismou', primary: 'blue', glyph: CORE_GLYPH },
  account: { title: 'Account', primary: 'orange', glyph: ACCOUNT_GLYPH },
  contacts: { title: 'Contacts', primary: 'green', glyph: CONTACT_GLYPH },
  drive: { title: 'Drive', primary: 'blue', glyph: DRIVE_GLYPH },
  calendar: {
    title: 'Calendar',
    primary: 'cyan',
    glyph: CALENDAR_GLYPH,
    inlay: `<path fill="#fff" d="${CALENDAR_DAYS}"/>`,
  },
  bridge: { title: 'Bridge', primary: 'violet', glyph: BRIDGE_GLYPH },
  office: { title: 'Office', primary: 'yellow', glyph: OFFICE_GLYPH },
  admin: { title: 'Administration', primary: 'red', glyph: ADMIN_GLYPH },
};

/**
 * The two ends of each palette colour's texture gradient, in hex for SVG files (favicons).
 * They match the `--<colour>-light` and `--<colour>-dark` tokens of styles.css.
 */
export const PALETTE_TEXTURE_HEX: Readonly<Record<PaletteColor, { light: string; dark: string }>> =
  {
    blue: { light: '#3774d4', dark: '#2751b8' },
    cyan: { light: '#2ba1a7', dark: '#007e8f' },
    green: { light: '#459b61', dark: '#187549' },
    violet: { light: '#7f67c5', dark: '#6542a3' },
    yellow: { light: '#eec96c', dark: '#d5a13c' },
    orange: { light: '#e4914e', dark: '#cb6620' },
    red: { light: '#de3c37', dark: '#bb081a' },
  };

/** The glyph as a standalone 24px SVG document (white on transparent), for CSS masks. */
export function appGlyphSvg(brand: AppBrand): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${APP_BRANDS[brand].glyph}</svg>`;
}

/**
 * The app's favicon: the glyph in the primary texture (its primary's light gradient under a film
 * grain). The
 * grain is coarse and quiet (one octave, low opacity) so it reads as texture at 32px and
 * vanishes into a clean silhouette at 16px instead of turning into noise.
 */
export function appFaviconSvg(brand: AppBrand): string {
  const { title, primary, glyph } = APP_BRANDS[brand];
  const { light, dark } = PALETTE_TEXTURE_HEX[primary];
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="64" height="64">',
    `<title>${title}</title>`,
    '<defs>',
    `<mask id="glyph" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">${glyph}</mask>`,
    '<linearGradient id="fill" x1="0.3" y1="0" x2="0.7" y2="1">',
    `<stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/>`,
    '</linearGradient>',
    '<filter id="grain" x="0" y="0" width="100%" height="100%">',
    '<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7" stitchTiles="stitch"/>',
    '<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0"/>',
    '</filter>',
    '</defs>',
    '<g mask="url(#glyph)">',
    '<rect width="24" height="24" fill="url(#fill)"/>',
    '<rect width="24" height="24" filter="url(#grain)" opacity="0.45" style="mix-blend-mode:overlay"/>',
    '</g>',
    APP_BRANDS[brand].inlay ?? '',
    '</svg>',
  ].join('');
}
