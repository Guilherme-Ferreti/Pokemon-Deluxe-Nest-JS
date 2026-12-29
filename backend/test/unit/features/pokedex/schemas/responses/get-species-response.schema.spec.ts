import { describe, expect, it } from 'vitest';
import { PokemonType } from '../../../../../../src/common/types/pokemon-type.enum.js';
import { damageTakenByType } from '../../../../../../src/features/pokemon/mechanics/type-effectiveness.js';
import { getSpeciesResponseSchema } from '../../../../../../src/features/pokedex/schemas/responses/get-species-response.schema.js';

const portraits = { regular: 'regular.png', shiny: null };

const ivysaur = {
  id: '01980000-0000-7000-8000-000000000002',
  slug: 'ivysaur',
  name: 'Ivysaur',
  types: ['grass', 'poison'],
  pokedexNumber: 2,
  genus: 'Seed Pokémon',
  textEntry: 'A bulb on its back.',
  sprites: {
    backDefault: null,
    backFemale: null,
    backShiny: null,
    backShinyFemale: null,
    frontDefault: 'front.png',
    frontFemale: null,
    frontShiny: null,
    frontShinyFemale: null,
  },
  portraits,
  traits: [],
  generation: '1',
  catchRatePercentage: 17.65,
  genderRatio: { male: 87.5, female: 12.5 },
  damageTaken: damageTakenByType([PokemonType.Grass, PokemonType.Poison]),
  catchStatistics: {
    global: { regular: 3, shiny: 1 },
    currentUser: { regular: 1, shiny: 0 },
  },
};

const tackle = {
  id: '01980000-0000-7000-8000-000000000003',
  name: 'Tackle',
  type: 'normal',
  category: 'damage',
  power: 40,
  accuracy: 100,
  ailment: null,
  ailmentChance: null,
  flinchChance: null,
  isZMove: false,
  isDynamaxMove: false,
};

const record = {
  ...ivysaur,
  pokedexOrder: 2,
  catchRate: 45,
  genderRate: '1',
  previousSpecies: {
    name: 'Bulbasaur',
    slug: 'bulbasaur',
    pokedexNumber: 1,
    portraits,
  },
  nextSpecies: null,
  previousEvolutions: [
    {
      minLevel: 16,
      gender: null,
      evolutionItem: null,
      from: { id: 'x', name: 'Bulbasaur', slug: 'bulbasaur', portraits },
    },
  ],
  evolutions: [
    {
      minLevel: null,
      gender: 'female',
      evolutionItem: { name: 'Leaf Stone', sprite: 'leaf.png', price: 100 },
      into: { id: 'y', name: 'Venusaur', slug: 'venusaur', portraits },
    },
  ],
  baseMoves: [{ ...tackle, pp: 35 }],
};

describe('getSpeciesResponseSchema', () => {
  it('groups the evolutions into a chain and drops internal columns', () => {
    expect(getSpeciesResponseSchema.parse(record)).toEqual({
      ...ivysaur,
      previousSpecies: {
        name: 'Bulbasaur',
        slug: 'bulbasaur',
        pokedexNumber: 1,
        portrait: 'regular.png',
      },
      nextSpecies: null,
      baseMoves: [tackle],
      evolutionChain: {
        previous: [
          {
            species: {
              name: 'Bulbasaur',
              slug: 'bulbasaur',
              portrait: 'regular.png',
            },
            minLevel: 16,
            gender: null,
            evolutionItem: null,
          },
        ],
        into: [
          {
            species: {
              name: 'Venusaur',
              slug: 'venusaur',
              portrait: 'regular.png',
            },
            minLevel: null,
            gender: 'female',
            evolutionItem: { name: 'Leaf Stone', sprite: 'leaf.png' },
          },
        ],
      },
    });
  });

  it('returns an empty chain for a species that does not evolve', () => {
    const { evolutionChain } = getSpeciesResponseSchema.parse({
      ...record,
      previousEvolutions: [],
      evolutions: [],
    });

    expect(evolutionChain).toEqual({ previous: [], into: [] });
  });
});
