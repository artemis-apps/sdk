import { describe, expect, it } from 'vitest';
import { initialsOf } from '../../src/lib/initials.ts';

describe('initialsOf', () => {
  it('keeps the first and last initials', () => {
    expect(initialsOf('Ada King Lovelace')).toBe('AL');
  });

  it('handles single words and extra spaces', () => {
    expect(initialsOf('  ada  ')).toBe('A');
  });

  it('returns an empty string for a blank name', () => {
    expect(initialsOf('   ')).toBe('');
  });
});
