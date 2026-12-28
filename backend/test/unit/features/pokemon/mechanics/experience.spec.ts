import { expect, it } from 'vitest';
import gameConfig from '../../../../../src/config/game.config.js';
import { experienceProgress } from '../../../../../src/features/pokemon/mechanics/experience.js';

it.each([
  [36, 36_720, { current: 720, needed: 1000 }],
  [1, 1000, { current: 0, needed: 1000 }],
  [100, 100_000, null],
])('at level %i with %i XP', (level, experience, expected) => {
  expect(
    experienceProgress({ level, experience }, gameConfig().pokemon),
  ).toEqual(expected);
});
