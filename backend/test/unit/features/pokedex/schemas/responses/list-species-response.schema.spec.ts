import { describe, expect, it } from 'vitest';
import { listSpeciesResponseSchema } from '../../../../../../src/features/pokedex/schemas/responses/list-species-response.schema.js';

const page = {
  currentPage: 1,
  lastPage: 1,
  perPage: 50,
  from: 1,
  to: 1,
  total: 1,
};

const bulbasaur = {
  id: '01980000-0000-7000-8000-000000000001',
  slug: 'bulbasaur',
  name: 'Bulbasaur',
  types: ['grass', 'poison'],
  pokedexNumber: 1,
  generation: '1',
  regularInBox: true,
  shinyInBox: false,
};

describe('listSpeciesResponseSchema', () => {
  it('exposes only the regular portrait and drops other columns', () => {
    const row = {
      ...bulbasaur,
      portraits: { regular: 'regular.png', shiny: 'shiny.png' },
      catchRate: 45,
    };

    expect(listSpeciesResponseSchema.parse({ ...page, data: [row] })).toEqual({
      ...page,
      data: [{ ...bulbasaur, portrait: 'regular.png' }],
    });
  });
});
