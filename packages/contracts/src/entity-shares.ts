import { z } from 'zod';
import { AccountSchema } from './entities/account.entity.ts';

/*
 * Shares, kept by the core for every entity type alike (see
 * docs/architecture/entities/permissions-and-sharing.md). A share gives one account a set of
 * permissions of the entity's type, on the entity and its descendants.
 */

/** One account an entity is shared with. */
export const EntityShareSchema = z.object({
  account: AccountSchema,
  /** Complete: everything its permissions build on is included. */
  permissions: z.array(z.string()).min(1),
  /** Who granted it, `null` once that account no longer exists. */
  grantedBy: AccountSchema.nullable(),
  grantedAt: z.iso.datetime(),
});

export type EntityShare = z.infer<typeof EntityShareSchema>;

/** Who reaches an entity directly, as the share dialog shows it. */
export const EntitySharingSchema = z.object({
  /** `null` once the owner's account no longer exists. */
  owner: AccountSchema.nullable(),
  /** Shares of this entity only: those of an ancestor are listed on the ancestor. */
  shares: z.array(EntityShareSchema),
  /** The calling account's own permissions on the entity. */
  permissions: z.array(z.string()),
});

export type EntitySharing = z.infer<typeof EntitySharingSchema>;

/** PUT on a share: the permissions one account receives (completed by the core). */
export const ShareInputSchema = z.object({
  permissions: z.array(z.string().min(1).max(40)).min(1).max(40),
});

export type ShareInput = z.infer<typeof ShareInputSchema>;
