import { describe, expect, it } from 'vitest';
import {
  APP_BRANDS,
  type AppBrand,
  appFaviconSvg,
  PALETTE_TEXTURE_HEX,
} from '../../src/brand/app-brands.ts';
import accountFavicon from '../../src/brand/favicons/account.svg?raw';
import adminFavicon from '../../src/brand/favicons/admin.svg?raw';
import bridgeFavicon from '../../src/brand/favicons/bridge.svg?raw';
import calendarFavicon from '../../src/brand/favicons/calendar.svg?raw';
import contactsFavicon from '../../src/brand/favicons/contacts.svg?raw';
import coreFavicon from '../../src/brand/favicons/core.svg?raw';
import driveFavicon from '../../src/brand/favicons/drive.svg?raw';
import officeFavicon from '../../src/brand/favicons/office.svg?raw';

const BRANDS = Object.keys(APP_BRANDS) as AppBrand[];
const FILES: Record<AppBrand, string> = {
  core: coreFavicon,
  account: accountFavicon,
  contacts: contactsFavicon,
  drive: driveFavicon,
  calendar: calendarFavicon,
  bridge: bridgeFavicon,
  office: officeFavicon,
  admin: adminFavicon,
};

describe('app brands', () => {
  it.each(BRANDS)('draws the %s favicon as its glyph in its primary texture', (brand) => {
    const svg = new DOMParser().parseFromString(appFaviconSvg(brand), 'image/svg+xml');
    const { light, dark } = PALETTE_TEXTURE_HEX[APP_BRANDS[brand].primary];

    expect(svg.querySelector('parsererror')).toBeNull();
    expect(svg.querySelector('title')?.textContent).toBe(APP_BRANDS[brand].title);
    expect(svg.querySelector('mask [fill="#fff"]')).not.toBeNull();
    const stops = [...svg.querySelectorAll('stop')].map((stop) => stop.getAttribute('stop-color'));
    expect(stops).toEqual([light, dark]);
    expect(svg.querySelector('feTurbulence')).not.toBeNull();
  });

  it.each(BRANDS)('ships favicons/%s.svg in sync with its definition', (brand) => {
    expect(FILES[brand].trim()).toBe(appFaviconSvg(brand));
  });
});
