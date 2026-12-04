import { z } from 'zod';

/**
 * The picture of an account or a contact. Never an external URL:
 * - `generated`: drawn from a random seed (regenerating draws a new seed, the entity id never changes);
 * - `file`: an image stored by the core's storage, served at a public, unguessable URL.
 */
export const AvatarSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('generated'), seed: z.uuidv4() }),
  z.object({ kind: z.literal('file'), fileId: z.uuidv4(), url: z.url() }),
]);

export type Avatar = z.infer<typeof AvatarSchema>;

/** Storage form of an avatar: `generated:<seed>` or `file:<fileId>`. */
export type AvatarReference = `generated:${string}` | `file:${string}`;

export function formatAvatarReference(avatar: Avatar): AvatarReference {
  return avatar.kind === 'generated' ? `generated:${avatar.seed}` : `file:${avatar.fileId}`;
}

/**
 * Parses a stored reference. `resolveFileUrl` turns a file id into its public URL
 * (it depends on where the core is).
 */
export function parseAvatarReference(
  reference: string,
  resolveFileUrl: (fileId: string) => string,
): Avatar {
  const separator = reference.indexOf(':');
  const kind = reference.slice(0, separator);
  const value = reference.slice(separator + 1);
  return AvatarSchema.parse(
    kind === 'file'
      ? { kind, fileId: value, url: resolveFileUrl(value) }
      : { kind: 'generated', seed: value },
  );
}

/**
 * Body of an avatar regeneration: the seed of the face the person picked from the previews
 * (drawn by the client, so what was shown is what gets saved).
 */
export const AvatarRegenerationSchema = z.object({ seed: z.uuidv4() });

export type AvatarRegeneration = z.infer<typeof AvatarRegenerationSchema>;
