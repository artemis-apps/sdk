import { describe, expect, it } from 'vitest';
import {
  closePermissions,
  EntityTypeDefinitionSchema,
  entityTypeProblems,
  grantableLevels,
  levelPermissions,
  operationPermission,
  shareLevelOf,
} from '../src/entity-types.ts';
import { noteType } from './support/note-type.ts';

describe('entity type definitions', () => {
  it('accept a permission tree rooted at read', () => {
    expect(entityTypeProblems(noteType)).toEqual([]);
    expect(operationPermission(noteType, 'comment')).toBe('comment');
    expect(operationPermission(noteType, 'delete')).toBeUndefined();
  });

  it.each([
    ['no share', { permissions: { read: null, write: 'read' } }],
    ['a second root', { permissions: { read: null, share: null } }],
    ['a cycle', { permissions: { read: null, a: 'b', b: 'a', share: 'read' } }],
    ['an unknown base', { permissions: { read: null, share: 'write' } }],
    ['a list on write', { operations: { list: 'write', read: 'read' } }],
    ['an operation on nothing', { operations: { list: 'read', read: 'read', x: 'nope' } }],
    [
      'an operation on an inherited name',
      { operations: { list: 'read', read: 'read', x: 'constructor' } },
    ],
    ['a base of an inherited name', { permissions: { read: null, share: 'constructor' } }],
  ])('refuse %s', (_, change) => {
    expect(EntityTypeDefinitionSchema.safeParse({ ...noteType, ...change }).success).toBe(false);
  });

  it('complete permissions with what they build on', () => {
    expect(closePermissions(noteType, ['write'])).toEqual(['read', 'comment', 'write']);
    expect(closePermissions(noteType, ['unknown'])).toEqual([]);
  });
});

describe('share levels', () => {
  it('derive from the type', () => {
    expect(levelPermissions(noteType, 'reader')).toEqual(['read']);
    expect(levelPermissions(noteType, 'writer')).toEqual(['read', 'comment', 'write']);
    expect(levelPermissions(noteType, 'manager')).toEqual(['read', 'comment', 'write', 'share']);
  });

  it('name a set of permissions, or call it custom', () => {
    expect(shareLevelOf(noteType, ['read'])).toBe('reader');
    expect(shareLevelOf(noteType, ['write'])).toBe('writer');
    expect(shareLevelOf(noteType, ['share'])).toBe('manager');
    expect(shareLevelOf(noteType, ['comment'])).toBe('custom');
  });

  it('are offered up to what one holds', () => {
    expect(grantableLevels(noteType, ['read', 'comment', 'write'])).toEqual(['reader', 'writer']);
  });
});
