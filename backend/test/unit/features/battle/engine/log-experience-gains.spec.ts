import { expect, it } from 'vitest';
import type { ExperienceGain } from '../../../../../src/common/schemas/battle-state.schema.js';
import { logExperienceGains } from '../../../../../src/features/battle/engine/log-experience-gains.js';
import { buildTurn, logOf } from '../support/builders.js';

it.each<[Partial<ExperienceGain>, string[]]>([
  [{ earnedExperience: 0 }, []],
  [{}, ['event: Pikachu gained 1,375 XP!']],
  [
    { levelAfter: 51 },
    ['event: Pikachu gained 1,375 XP and grew to level 51!'],
  ],
  [
    { isFromExperienceShare: true },
    ['event: Pikachu gained 1,375 XP via XP Share!'],
  ],
  [
    { earnedExperience: 0, isAtMaxLevel: true },
    ['event: Pikachu is at the max level and gained no XP.'],
  ],
])('describes %o', (gain, expected) => {
  const turn = buildTurn({
    state: {
      experienceGains: [
        {
          combatantIndex: 0,
          earnedExperience: 1375,
          levelBefore: 50,
          levelAfter: 50,
          isFromExperienceShare: false,
          isAtMaxLevel: false,
          ...gain,
        },
      ],
    },
  });

  logExperienceGains(turn);

  expect(logOf(turn)).toEqual(expected);
});
