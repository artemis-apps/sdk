import { describe, expect, it } from 'vitest';
import { untranslated } from '../src/messages.ts';
import { sharedEn } from '../src/shared/en.ts';
import { sharedFr } from '../src/shared/fr.ts';

describe('shared messages', () => {
  it('are all translated into French', () => {
    expect(untranslated(sharedEn, sharedFr)).toEqual([]);
  });
});
