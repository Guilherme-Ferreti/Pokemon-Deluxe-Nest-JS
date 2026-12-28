import { expect, it } from 'vitest';
import { firstMoverChance } from '../../../../../src/features/battle/mechanics/turn-order.js';

it.each([
  [100, 100, 50],
  [1, 100, 0.99],
  [100, 1, 99.01],
  [100, 50, 66.67],
])(
  'gives level %i against %i a %d%% chance to move first',
  (level, opponentLevel, chance) => {
    expect(firstMoverChance(level, opponentLevel)).toBeCloseTo(chance, 2);
  },
);
