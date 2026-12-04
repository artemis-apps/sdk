import { describe, expect, it } from 'vitest';
import {
  CORE_PERMISSIONS,
  DELEGABLE_CORE_PERMISSIONS,
  DelegablePermissionSchema,
  formatScope,
  hasPermissions,
  intersectPermissions,
  isAdminPermission,
  isTypePermission,
  parseScope,
  parseTypePermission,
  permissionNamespace,
} from '../src/permissions.ts';

describe('core permissions', () => {
  it('have no duplicates and follow <namespace>[:<resource>]:<action>, all lowercase', () => {
    expect(CORE_PERMISSIONS).toHaveLength(new Set(CORE_PERMISSIONS).size);
    for (const permission of CORE_PERMISSIONS) {
      expect(permission).toMatch(/^[a-z]+(:[a-z]+)?:[a-z]+$/);
    }
  });

  it('never let apps receive admin permissions', () => {
    const adminPermissions = CORE_PERMISSIONS.filter(isAdminPermission);
    expect(adminPermissions.length).toBeGreaterThan(0);
    for (const permission of adminPermissions) {
      expect(DELEGABLE_CORE_PERMISSIONS).not.toContain(permission);
      expect(DelegablePermissionSchema.safeParse(permission).success).toBe(false);
    }
  });
});

describe('type permissions', () => {
  it('are <namespace>.<name>:<permission>', () => {
    expect(isTypePermission('calendar.event:write')).toBe(true);
    expect(isTypePermission('calendar:write')).toBe(false);
    expect(isTypePermission('Calendar.event:write')).toBe(false);
    expect(DelegablePermissionSchema.safeParse('drive.item:read').success).toBe(true);
  });

  it('split into their type and permission, and name their namespace', () => {
    expect(parseTypePermission('calendar.event:write')).toEqual({
      type: 'calendar.event',
      permission: 'write',
    });
    expect(permissionNamespace('calendar.event:write')).toBe('calendar');
    expect(permissionNamespace('admin:accounts:write')).toBe('admin');
  });
});

describe('scopes', () => {
  it('parses a scope, dropping unknown and duplicate values', () => {
    expect(parseScope('account:read  unknown account:read contacts.contact:read')).toEqual([
      'account:read',
      'contacts.contact:read',
    ]);
    expect(parseScope(undefined)).toEqual([]);
  });

  it('round-trips through formatScope', () => {
    expect(parseScope(formatScope(['account:read', 'contacts.contact:write']))).toEqual([
      'account:read',
      'contacts.contact:write',
    ]);
  });

  it('checks and intersects permissions', () => {
    expect(hasPermissions(['account:read', 'account:write'], ['account:read'])).toBe(true);
    expect(hasPermissions(['account:read'], ['account:read', 'account:write'])).toBe(false);
    expect(intersectPermissions(['account:read', 'account:write'], ['account:write'])).toEqual([
      'account:write',
    ]);
  });
});
