import { describe, expect, it } from 'vitest';
import { Ailment } from '../../../../../src/common/types/ailment.enum.js';
import {
  catchChance,
  isNight,
} from '../../../../../src/features/battle/mechanics/catch-chance.js';
import { rules } from '../support/builders.js';

const { Burn, Freeze, Paralysis, Poison, Sleep } = Ailment;

describe('catchChance', () => {
  it.each([
    [190, 100, null, 1, 74.5098],
    [190, 10, null, 1, 100],
    [45, 100, null, 1, 17.6471],
    [45, 10, null, 1, 41.4706],
    [45, 10, Sleep, 1, 82.9412],
    [45, 10, Sleep, 2, 100],
    [3, 100, null, 1, 1.1765],
    [3, 10, null, 1, 2.7647],
    [3, 10, Sleep, 1, 5.5294],
    [3, 10, Sleep, 2, 11.0588],
    [51, 0, null, 1, 50],
    [51, 100, Sleep, 1, 40],
    [51, 100, Freeze, 1, 40],
    [51, 100, Paralysis, 1, 30],
    [51, 100, Burn, 1, 30],
    [51, 100, Poison, 1, 30],
  ] as const)(
    'with rate %i, %i%% HP, ailment %s and a %ix ball is %d%%',
    (catchRate, currentHp, ailment, multiplier, expected) => {
      expect(
        catchChance(
          { currentHp, maxHp: 100, ailment },
          catchRate,
          multiplier,
          rules.catching,
        ),
      ).toBeCloseTo(expected, 4);
    },
  );
});

it.each([
  [5, true],
  [6, false],
  [17, false],
  [18, true],
])('at %i:00 night is %s', (hour, expected) => {
  expect(isNight(new Date(2026, 0, 1, hour), rules.catching)).toBe(expected);
});
