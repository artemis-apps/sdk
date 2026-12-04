import { CORE_STORAGE_PATHS, fillPath } from '@ismou-workspace/contracts';
import { describe, expect, it } from 'vitest';
import { accountFromClaims, preferencesFromClaims } from '../../src/oidc/account-claims.ts';
import { CORE_URL } from '../support/test-platform.ts';

const IDENTITY = {
  sub: '1f0c6a52-8a39-4c43-9d55-0f6c1b0e2a11',
  email: 'ada@example.com',
  name: 'Ada',
};
const SEED = '7b6e2d1c-3f4a-4b5c-8d9e-0a1b2c3d4e5f';
const FILE_ID = '3d2c1b0a-9f8e-4d7c-a6b5-4c3d2e1f0a9b';
const PICTURE = new URL(fillPath(CORE_STORAGE_PATHS.publicFile, { fileId: FILE_ID }), CORE_URL)
  .href;

describe('account from ID token claims', () => {
  it('reads a generated avatar from `avatar_seed`', () => {
    expect(accountFromClaims({ ...IDENTITY, avatar_seed: SEED })).toEqual({
      id: IDENTITY.sub,
      email: IDENTITY.email,
      name: IDENTITY.name,
      avatar: { kind: 'generated', seed: SEED },
    });
  });

  it('reads an uploaded picture from `picture`, its file id being the last path segment', () => {
    expect(accountFromClaims({ ...IDENTITY, picture: PICTURE })?.avatar).toEqual({
      kind: 'file',
      fileId: FILE_ID,
      url: PICTURE,
    });
  });

  it('refuses claims without a usable avatar', () => {
    expect(accountFromClaims(IDENTITY)).toBeUndefined();
    expect(accountFromClaims({ ...IDENTITY, picture: `${CORE_URL}/files/not-a-file-id` })).toBe(
      undefined,
    );
  });
});

describe('preferencesFromClaims', () => {
  it('reads the language, English when it is missing or one the platform does not speak', () => {
    expect(preferencesFromClaims({ ...IDENTITY, locale: 'fr' })).toEqual({ locale: 'fr' });
    expect(preferencesFromClaims(IDENTITY)).toEqual({ locale: 'en' });
    expect(preferencesFromClaims({ ...IDENTITY, locale: 'de' })).toEqual({ locale: 'en' });
  });
});
