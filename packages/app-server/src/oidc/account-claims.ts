import {
  type Account,
  type AccountClaims,
  type AccountPreferences,
  type Avatar,
  AvatarSchema,
  DEFAULT_LOCALE,
  isLocale,
} from '@ismou-workspace/contracts';

/**
 * The avatar carried by ID token claims: `picture` is the public URL of an uploaded image (its
 * last path segment is the file id), `avatar_seed` the seed of a generated one.
 * `undefined` when the claims carry neither, or something that is not an avatar.
 */
function avatarFromClaims({ picture, avatar_seed: seed }: AccountClaims): Avatar | undefined {
  const candidate = picture
    ? { kind: 'file', fileId: new URL(picture).pathname.split('/').pop(), url: picture }
    : { kind: 'generated', seed };
  const parsed = AvatarSchema.safeParse(candidate);
  return parsed.success ? parsed.data : undefined;
}

/** The account an ID token identifies; `undefined` when its avatar claims are unusable. */
export function accountFromClaims(claims: AccountClaims): Account | undefined {
  const avatar = avatarFromClaims(claims);
  return avatar && { id: claims.sub, email: claims.email, name: claims.name, avatar };
}

/** The preferences ID token claims carry; a language the platform doesn't speak is English. */
export function preferencesFromClaims({ locale }: AccountClaims): AccountPreferences {
  return { locale: isLocale(locale) ? locale : DEFAULT_LOCALE };
}
