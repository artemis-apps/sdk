import { z } from 'zod';

/*
 * Permissions, which double as OAuth scopes. Two kinds:
 * - core permissions, `<namespace>:<resource>:<action>` or `<namespace>:<action>`: the core's own
 *   (accounts, administration, the directory), listed below;
 * - type permissions, `<type>:<permission>` (`calendar.event:write`): declared by the entity
 *   types apps bring (see `entity-types.ts`), unknown to the core until an app declares them.
 *
 * Non-admin permissions are relative to the connected account. They never name one entity:
 * which entities of others an account reaches is decided by sharing.
 */

/** The core's own permissions. */
export const CORE_PERMISSIONS = [
  'account:read',
  'account:write',
  'admin:accounts:read',
  'admin:accounts:write',
  'admin:apps:read',
  'admin:apps:write',
  'admin:logs:read',
  'directory:read',
] as const;

export type CorePermission = (typeof CORE_PERMISSIONS)[number];

export const CorePermissionSchema = z.enum(CORE_PERMISSIONS);

/** Namespace of platform administration. Only ever granted to accounts, never to apps. */
export const ADMIN_NAMESPACE = 'admin';

export type AdminPermission = Extract<CorePermission, `${typeof ADMIN_NAMESPACE}:${string}`>;

/** Core permissions an app may request and receive. */
export type DelegableCorePermission = Exclude<CorePermission, AdminPermission>;

/** A permission on an entity type: `<namespace>.<name>:<permission>`. */
export type TypePermission = `${string}.${string}:${string}`;

/** Anything an app may request in its manifest and receive in its tokens. */
export type DelegablePermission = DelegableCorePermission | TypePermission;

export type Permission = CorePermission | TypePermission;

const SEGMENT = '[a-z][a-z0-9-]*';

/** `<namespace>.<name>`: an entity type id. */
export const ENTITY_TYPE_ID_PATTERN = new RegExp(`^${SEGMENT}\\.${SEGMENT}$`);
/** A permission or operation name within a type. */
export const ENTITY_TYPE_NAME_PATTERN = new RegExp(`^${SEGMENT}$`);
const TYPE_PERMISSION_PATTERN = new RegExp(`^${SEGMENT}\\.${SEGMENT}:${SEGMENT}$`);

export function isAdminPermission(permission: string): permission is AdminPermission {
  return permission.startsWith(`${ADMIN_NAMESPACE}:`);
}

export function isCorePermission(value: string): value is CorePermission {
  return (CORE_PERMISSIONS as readonly string[]).includes(value);
}

export function isTypePermission(value: string): value is TypePermission {
  return value.length <= 120 && TYPE_PERMISSION_PATTERN.test(value);
}

export function isPermission(value: string): value is Permission {
  return isCorePermission(value) || isTypePermission(value);
}

export function isDelegablePermission(value: string): value is DelegablePermission {
  return isPermission(value) && !isAdminPermission(value);
}

export const TypePermissionSchema = z.string().refine(isTypePermission, {
  message: 'Expected `<namespace>.<name>:<permission>` in lowercase kebab-case',
}) as unknown as z.ZodType<TypePermission, string>;

/** The delegable core permissions. */
export const DELEGABLE_CORE_PERMISSIONS: readonly DelegableCorePermission[] =
  CORE_PERMISSIONS.filter(
    (permission): permission is DelegableCorePermission => !isAdminPermission(permission),
  );

export const DelegablePermissionSchema = z.string().refine(isDelegablePermission, {
  message: 'Expected a delegable core permission or a type permission',
}) as unknown as z.ZodType<DelegablePermission, string>;

export const PermissionSchema = z.string().refine(isPermission, {
  message: 'Expected a core permission or a type permission',
}) as unknown as z.ZodType<Permission, string>;

/** Platform administration: the only permissions granted account by account, by an administrator. */
export const ADMIN_PERMISSIONS: readonly AdminPermission[] = CORE_PERMISSIONS.filter(
  (permission): permission is AdminPermission => isAdminPermission(permission),
);

export const AdminPermissionSchema = z.enum(
  ADMIN_PERMISSIONS as [AdminPermission, ...AdminPermission[]],
);

/**
 * Whether an account holds a permission without anyone granting it: its own profile, the
 * directory, and every permission of every type over its own entities. Only administration is
 * granted; which entities of others it reaches is up to sharing.
 */
export function isBaseAccountPermission(permission: string): boolean {
  return isDelegablePermission(permission);
}

/** A type permission: the entity type and the permission within it. */
export function typePermission(type: string, permission: string): TypePermission {
  return `${type}:${permission}` as TypePermission;
}

/** Splits a type permission (`calendar.event:write` → `calendar.event`, `write`). */
export function parseTypePermission(permission: TypePermission): {
  type: string;
  permission: string;
} {
  const separator = permission.lastIndexOf(':');
  return { type: permission.slice(0, separator), permission: permission.slice(separator + 1) };
}

/**
 * The namespace a permission belongs to: a core namespace (`account`, `admin`, `directory`), or
 * the namespace of a type (`calendar` for `calendar.event:write`).
 */
export function permissionNamespace(permission: Permission): string {
  const end = isTypePermission(permission) ? permission.indexOf('.') : permission.indexOf(':');
  return permission.slice(0, end);
}

const SCOPE_SEPARATOR = ' ';

/** Parses an OAuth `scope` string. Unknown values are dropped, duplicates removed. */
export function parseScope(scope: string | null | undefined): Permission[] {
  if (!scope) return [];
  return [...new Set(scope.split(SCOPE_SEPARATOR).filter(isPermission))];
}

export function formatScope(permissions: readonly string[]): string {
  return [...new Set(permissions)].join(SCOPE_SEPARATOR);
}

export function hasPermissions(granted: readonly string[], required: readonly string[]): boolean {
  return required.every((permission) => granted.includes(permission));
}

export function intersectPermissions<T extends string>(
  left: readonly T[],
  right: readonly string[],
): T[] {
  return left.filter((permission) => right.includes(permission));
}
