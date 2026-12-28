import { describe, expect, it } from 'vitest';
import { Ailment } from '../../../../../src/common/types/ailment.enum.js';
import { rollMove } from '../../../../../src/features/battle/mechanics/move-roll.js';
import { buildMove, rules } from '../support/builders.js';
import { scriptedRandom } from '../support/scripted-random.js';

const HIT = { isCritical: false, randomFactor: 1 };
const landed = {
  hasHit: true,
  hits: [HIT],
  causesFlinch: false,
  ailment: null,
};

describe('rollMove', () => {
  it.each([
    [
      'misses without rolling anything else',
      { minHits: 2, maxHits: 5, flinchChance: 30, ailment: Ailment.Burn },
      [false],
      { ...landed, hasHit: false, hits: [] },
    ],
    [
      'rolls the critical hit and random factor',
      {},
      [true, true, 0.85],
      { ...landed, hits: [{ isCritical: true, randomFactor: 0.85 }] },
    ],
    [
      'rolls the hit count and each hit separately',
      { minHits: 2, maxHits: 5 },
      [true, 3, true, 0.85, false, 1, false, 0.95],
      {
        ...landed,
        hits: [
          { isCritical: true, randomFactor: 0.85 },
          HIT,
          { isCritical: false, randomFactor: 0.95 },
        ],
      },
    ],
    [
      'does not roll a fixed hit count',
      { minHits: 2, maxHits: 2 },
      [true, false, 1, false, 1],
      { ...landed, hits: [HIT, HIT] },
    ],
    [
      'can cause a flinch',
      { flinchChance: 30 },
      [true, false, 1, true],
      { ...landed, causesFlinch: true },
    ],
    [
      'can inflict its ailment',
      { ailment: Ailment.Burn, ailmentChance: 10 },
      [true, false, 1, true],
      { ...landed, ailment: Ailment.Burn },
    ],
    [
      'can fail to inflict its ailment',
      { ailment: Ailment.Burn, ailmentChance: 10 },
      [true, false, 1, false],
      landed,
    ],
    [
      'rolls no hits without power',
      { power: null, ailment: Ailment.Paralysis },
      [true, true],
      { ...landed, hits: [], ailment: Ailment.Paralysis },
    ],
    [
      'picks the ailment when it is unknown',
      { ailment: Ailment.Unknown, ailmentChance: 20 },
      [true, false, 1, true, Ailment.Freeze],
      { ...landed, ailment: Ailment.Freeze },
    ],
  ])('%s', (_, move, rolls, expected) => {
    const random = scriptedRandom(rolls);

    expect(rollMove(buildMove(move), rules.battle, random)).toEqual(expected);
    random.expectAllRollsUsed();
  });

  it('uses the chances of the move', () => {
    const random = scriptedRandom([true, false, 1, false, false]);
    const move = buildMove({
      accuracy: 85,
      flinchChance: 30,
      ailment: Ailment.Burn,
      ailmentChance: 10,
    });

    rollMove(move, rules.battle, random);

    expect(random.chances).toEqual([85, 6.25, 30, 10]);
  });
});
