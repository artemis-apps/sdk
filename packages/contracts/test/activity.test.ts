import { describe, expect, it } from 'vitest';
import {
  ACTIVITY_ACTIONS,
  ActivityActionSchema,
  ActivityEventQuerySchema,
  ActivityReportSchema,
  activityLevelsFrom,
  activityNamespace,
  formatActivityEventQuery,
} from '../src/activity.ts';

describe('activity actions', () => {
  it('follow <namespace>:<event>, without duplicates', () => {
    expect(ACTIVITY_ACTIONS).toHaveLength(new Set(ACTIVITY_ACTIONS).size);
    for (const action of ACTIVITY_ACTIONS) {
      expect(ActivityActionSchema.safeParse(action).success).toBe(true);
    }
  });

  it('rejects malformed actions', () => {
    for (const action of ['signed-in', 'Account:signed-in', 'account:signed in', 'a:b:c']) {
      expect(ActivityActionSchema.safeParse(action).success).toBe(false);
    }
  });

  it('extracts the namespace', () => {
    expect(activityNamespace('contacts:contact-created')).toBe('contacts');
  });
});

describe('activity levels', () => {
  it('are a minimum', () => {
    expect(activityLevelsFrom('info')).toEqual(['info', 'warn', 'error']);
    expect(activityLevelsFrom('warn')).toEqual(['warn', 'error']);
    expect(activityLevelsFrom('error')).toEqual(['error']);
  });
});

describe('activity report', () => {
  it('limits the size of details', () => {
    const report = { level: 'info', action: 'contacts:contact-created' } as const;
    expect(ActivityReportSchema.safeParse({ ...report, details: { id: 'x' } }).success).toBe(true);
    expect(
      ActivityReportSchema.safeParse({ ...report, details: { note: 'x'.repeat(3000) } }).success,
    ).toBe(false);
  });
});

describe('activity event query', () => {
  it('round-trips through the query string', () => {
    const query = {
      level: 'warn',
      appId: 'core',
      from: '2026-12-01T00:00:00.000Z',
    } as const;
    const parsed = ActivityEventQuerySchema.parse(
      Object.fromEntries(new URLSearchParams(formatActivityEventQuery(query))),
    );
    expect(parsed).toEqual(query);
  });
});
