import { z } from 'zod';
import { PermissionSchema } from '../permissions.ts';
import { AvatarSchema } from './avatar.entity.ts';

/** Identity of a person on the platform, as every app sees it. */
export const AccountSchema = z.object({
  id: z.uuidv4(),
  email: z.email(),
  name: z.string().min(1).max(120),
  avatar: AvatarSchema,
});

export type Account = z.infer<typeof AccountSchema>;

/** An account together with the permissions granted to it (in the current context). */
export const AccountWithPermissionsSchema = z.object({
  account: AccountSchema,
  permissions: z.array(PermissionSchema),
});

export type AccountWithPermissions = z.infer<typeof AccountWithPermissionsSchema>;
