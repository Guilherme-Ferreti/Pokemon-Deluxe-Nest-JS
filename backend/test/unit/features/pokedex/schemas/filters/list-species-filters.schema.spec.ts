import { describe, expect, it } from 'vitest';
import { listSpeciesFiltersSchema } from '../../../../../../src/features/pokedex/schemas/filters/list-species-filters.schema.js';

describe('listSpeciesFiltersSchema', () => {
  it('applies the defaults', () => {
    expect(listSpeciesFiltersSchema.parse({})).toEqual({
      sort: 'pokedexOrder',
      dir: 'asc',
      page: 1,
    });
  });

  it('parses every filter', () => {
    expect(
      listSpeciesFiltersSchema.parse({
        search: ' char ',
        types: 'fire,flying',
        traits: 'mega,gmax',
        generations: '1,9',
        sort: 'name',
        dir: 'desc',
        page: '3',
      }),
    ).toEqual({
      search: 'char',
      types: ['fire', 'flying'],
      traits: ['mega', 'gmax'],
      generations: ['1', '9'],
      sort: 'name',
      dir: 'desc',
      page: 3,
    });
  });

  it('escapes LIKE wildcards in the search', () => {
    expect(listSpeciesFiltersSchema.parse({ search: '5%_\\' }).search).toBe(
      '5\\%\\_\\\\',
    );
  });

  it.each([
    ['search', 'a'.repeat(51)],
    ['types', 'fire,water,grass'],
    ['types', 'shadow'],
    ['traits', 'shiny'],
    ['generations', '10'],
    ['sort', 'id'],
    ['dir', 'up'],
    ['page', '0'],
    ['page', '1001'],
    ['page', '1.5'],
    ['page', 'abc'],
  ])('rejects %s set to "%s"', (key, value) => {
    const { error } = listSpeciesFiltersSchema.safeParse({ [key]: value });

    expect(error?.issues[0]?.path[0]).toBe(key);
  });
});
