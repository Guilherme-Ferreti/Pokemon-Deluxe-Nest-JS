import { describe, expect, it } from 'vitest';
import { listPokemonFiltersSchema } from '../../../../../../src/features/box/schemas/filters/list-pokemon-filters.schema.js';

describe('listPokemonFiltersSchema', () => {
  it('applies the defaults', () => {
    expect(listPokemonFiltersSchema.parse({})).toEqual({
      sort: 'caughtAt',
      dir: 'desc',
      page: 1,
    });
  });

  it('parses every filter', () => {
    expect(
      listPokemonFiltersSchema.parse({
        search: ' 5% ',
        types: 'fire,flying',
        traits: 'shiny,mega',
        generations: '1,9',
        sort: 'level',
        dir: 'asc',
        page: '3',
      }),
    ).toEqual({
      search: '5\\%',
      types: ['fire', 'flying'],
      traits: ['shiny', 'mega'],
      generations: ['1', '9'],
      sort: 'level',
      dir: 'asc',
      page: 3,
    });
  });

  it.each([
    ['search', 'a'.repeat(51)],
    ['types', 'fire,water,grass'],
    ['traits', 'strong'],
    ['generations', '10'],
    ['sort', 'name'],
    ['dir', 'up'],
    ['page', '0'],
  ])('rejects %s set to "%s"', (key, value) => {
    const { error } = listPokemonFiltersSchema.safeParse({ [key]: value });

    expect(error?.issues[0]?.path[0]).toBe(key);
  });
});
