import { describe, expect, it } from 'vitest';
import { listSpeciesQuerySchema } from '../../../../../src/features/pokedex/schemas/list-species-query.schema.js';

describe('listSpeciesQuerySchema', () => {
  it('applies the defaults', () => {
    expect(listSpeciesQuerySchema.parse({})).toEqual({
      sort: 'pokedexOrder',
      dir: 'asc',
      page: 1,
    });
  });

  it('parses every filter', () => {
    expect(
      listSpeciesQuerySchema.parse({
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
    expect(listSpeciesQuerySchema.parse({ search: '5%_\\' }).search).toBe(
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
    const { error } = listSpeciesQuerySchema.safeParse({ [key]: value });

    expect(error?.issues[0]?.path[0]).toBe(key);
  });
});
