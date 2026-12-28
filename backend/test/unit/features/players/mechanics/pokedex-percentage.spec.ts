import { expect, it } from 'vitest';
import { pokedexPercentage } from '../../../../../src/features/players/mechanics/pokedex-percentage.js';

it.each([
  [0, 0, 0],
  [0, 1330, 0],
  [2, 3, 67],
  [1330, 1330, 100],
])('gives %i of %i species as %i%%', (pokedexCount, speciesCount, expected) => {
  expect(pokedexPercentage({ pokedexCount, speciesCount })).toBe(expected);
});
