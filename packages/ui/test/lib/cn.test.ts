import { describe, expect, it } from 'vitest';
import { cn } from '../../src/lib/cn.ts';

describe('cn', () => {
  it('lets the last conflicting tailwind class win', () => {
    expect(cn('px-2 py-1 text-sm', 'px-4')).toBe('py-1 text-sm px-4');
  });

  it('merges classes of custom theme tokens', () => {
    expect(cn('bg-primary text-primary-foreground', 'bg-destructive')).toBe(
      'text-primary-foreground bg-destructive',
    );
  });

  it('drops falsy values and flattens conditionals', () => {
    expect(cn('base', false, undefined, null, { active: true, hidden: false })).toBe('base active');
  });
});
