import type {
  ActivityAction,
  CorePermission,
  EntityName,
  ShareLevel,
} from '@ismou-workspace/contracts';

export { DEFAULT_LOCALE, LOCALES, type Locale } from '@ismou-workspace/contracts';

export interface EntityTranslation {
  singular: string;
  plural: string;
}

export interface PermissionTranslation {
  label: string;
  description: string;
}

export interface ShareLevelTranslation {
  label: string;
  /** What the level allows, in a few words. */
  description: string;
}

/** The core's permission namespaces (types bring their own names, in their definitions). */
export type CorePermissionNamespace = CorePermission extends `${infer Namespace}:${string}`
  ? Namespace
  : never;

/** Every level a share dialog shows: the three a share grants, a custom one, and the owner. */
export type ShareDialogLevel = ShareLevel | 'custom' | 'owner';

/**
 * Typed against the contracts: adding an entity or a core permission fails compilation until
 * every locale translates it. Type permissions are translated by their types.
 */
export interface Dictionary {
  entities: Record<EntityName, EntityTranslation>;
  permissions: Record<CorePermission, PermissionTranslation>;
  /** Headings used when core permissions are grouped by namespace. */
  permissionNamespaces: Record<CorePermissionNamespace, string>;
  /** Levels of a share (share dialogs). */
  shareLevels: Record<ShareDialogLevel, ShareLevelTranslation>;
  /** What happened, as the activity log shows it (who did it is shown next to it). */
  activityActions: Record<ActivityAction, string>;
}
