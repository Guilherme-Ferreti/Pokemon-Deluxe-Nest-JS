import { describe, expect, it } from 'vitest';
import { BattleType } from '../../../../../src/common/types/battle-type.enum.js';
import gameConfig from '../../../../../src/config/game.config.js';
import {
  experienceForDefeating,
  experienceProgress,
  gainExperience,
} from '../../../../../src/features/pokemon/mechanics/experience.js';

const config = gameConfig();
const { BattleTower, EliteFour, Gym, Trainer, Wild } = BattleType;

describe('experienceProgress', () => {
  it.each([
    [36, 36_720, { current: 720, needed: 1000 }],
    [1, 1000, { current: 0, needed: 1000 }],
    [100, 100_000, null],
  ])('at level %i with %i XP', (level, experience, expected) => {
    expect(experienceProgress({ level, experience }, config.pokemon)).toEqual(
      expected,
    );
  });
});

describe('experienceForDefeating', () => {
  it.each([
    [7, 5, Wild, true, 525],
    [10, 30, Wild, false, 83],
    [50, 50, Wild, false, 250],
    [50, 50, Trainer, false, 375],
    [50, 50, Trainer, true, 562],
    [55, 50, Gym, false, 550],
    [55, 50, Gym, true, 825],
    [50, 50, EliteFour, false, 500],
    [90, 90, BattleTower, false, 250],
    [90, 90, BattleTower, true, 375],
    [1, 100, Wild, false, 25],
    [100, 10, Wild, false, 750],
  ])(
    'for a level %i, at level %i, in a %s battle, knockout %s, is %i',
    (opponentLevel, level, battleType, isKnockout, expected) => {
      expect(
        experienceForDefeating(
          { opponentLevel, level, battleType, isKnockout },
          config.experience,
        ),
      ).toBe(expected);
    },
  );
});

describe('gainExperience', () => {
  it.each([
    [50_000, 375, 50_375, 50],
    [50_000, 1_124, 51_124, 51],
    [99_900, 500, 100_000, 100],
    [100_000, 500, 100_000, 100],
  ])('%i plus %i is %i, level %i', (current, gained, experience, level) => {
    expect(gainExperience(current, gained, config.pokemon)).toEqual({
      experience,
      level,
    });
  });
});
