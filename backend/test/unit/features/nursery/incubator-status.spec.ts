import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { incubatorStatus } from '../../../../src/features/nursery/mechanics/incubator-status.js';

describe('incubatorStatus', () => {
  const now = new Date('2026-01-01T12:00:00Z');
  const past = new Date('2026-01-01T11:00:00Z');
  const future = new Date('2026-01-01T13:00:00Z');

  beforeEach(() => {
    vi.useFakeTimers({ now });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('tells an empty incubator from one that was not purchased', () => {
    expect(incubatorStatus(false)).toBe('not-purchased');
    expect(incubatorStatus(true)).toBe('idle');
  });

  it.each([
    ['incubating', { readyToHatchAt: future, hatchedAt: null }],
    ['ready-to-hatch', { readyToHatchAt: now, hatchedAt: null }],
    ['ready-to-hatch', { readyToHatchAt: past, hatchedAt: null }],
    ['ready-to-catch', { readyToHatchAt: past, hatchedAt: past }],
  ])('is %s with %o', (status, incubation) => {
    expect(incubatorStatus(true, incubation)).toBe(status);
  });
});
