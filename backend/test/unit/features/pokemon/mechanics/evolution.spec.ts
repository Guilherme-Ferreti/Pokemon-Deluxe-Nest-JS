import { describe, expect, it } from 'vitest';
import { PokemonGender } from '../../../../../src/common/types/pokemon-gender.enum.js';
import { unmetEvolutionRequirement } from '../../../../../src/features/pokemon/mechanics/evolution.js';

const male = { level: 30, gender: PokemonGender.Male };
const item = { id: 'item-1', name: 'Ice Stone' };
const nothing = { minLevel: null, gender: null, evolutionItem: null };

describe('unmetEvolutionRequirement', () => {
  it.each([
    [nothing, [], null],
    [{ ...nothing, minLevel: 30 }, [], null],
    [{ ...nothing, minLevel: 31 }, [], 'Needs level 31'],
    [{ ...nothing, gender: PokemonGender.Male }, [], null],
    [
      { ...nothing, gender: PokemonGender.Female, minLevel: 99 },
      [],
      'Needs a female Pokémon',
    ],
    [{ ...nothing, evolutionItem: item }, ['item-1'], null],
    [{ ...nothing, evolutionItem: item }, ['item-2'], 'Needs an Ice Stone'],
    [
      { ...nothing, evolutionItem: { ...item, name: 'Water Stone' } },
      [],
      'Needs a Water Stone',
    ],
  ])('%o owning %o: %s', (evolution, ownedItemIds, expected) => {
    expect(unmetEvolutionRequirement(male, evolution, ownedItemIds)).toBe(
      expected,
    );
  });
});
