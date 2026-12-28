import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  boostFailureChance,
  rollBoostStones,
} from '../../../../../src/features/pokemon/mechanics/boost-stones.js';

const rules = { maxBoost: 100, safeUntil: 20, failureStep: 1 };

const roll = (boost: number, maxStones: number, targetBoost?: number) =>
  rollBoostStones({ boost, maxStones, targetBoost }, rules);

describe('boostFailureChance', () => {
  it.each([
    [0, 0],
    [19, 0],
    [20, 1],
    [60, 41],
    [99, 80],
    [100, null],
  ])('at +%i is %s', (boost, chance) => {
    expect(boostFailureChance(boost, rules)).toBe(chance);
  });
});

describe('rollBoostStones', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('always works below the safe boost', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);

    expect(roll(10, 10)).toEqual({
      stonesUsed: 10,
      successes: 10,
      failures: 0,
      boostBefore: 10,
      boostAfter: 20,
    });
  });

  it('uses up the stones that fail', () => {
    // At +60 a stone fails on a roll under 41%.
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.4).mockReturnValue(0.99);

    expect(roll(60, 3)).toMatchObject({
      stonesUsed: 3,
      successes: 2,
      failures: 1,
      boostAfter: 62,
    });
  });

  it('stops at the target, and at the max boost', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);

    expect(roll(5, 50, 8)).toMatchObject({ stonesUsed: 3, boostAfter: 8 });
    expect(roll(98, 50)).toMatchObject({ stonesUsed: 2, boostAfter: 100 });
    expect(roll(10, 50, 5)).toMatchObject({ stonesUsed: 0, boostAfter: 10 });
  });
});
