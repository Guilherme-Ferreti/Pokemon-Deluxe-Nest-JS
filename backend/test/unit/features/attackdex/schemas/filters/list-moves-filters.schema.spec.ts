import { describe, expect, it } from 'vitest';
import { listMovesFiltersSchema } from '../../../../../../src/features/attackdex/schemas/filters/list-moves-filters.schema.js';

describe('listMovesFiltersSchema', () => {
  it('applies the defaults', () => {
    expect(listMovesFiltersSchema.parse({})).toEqual({
      sort: 'name',
      dir: 'asc',
      page: 1,
    });
  });

  it('parses every filter', () => {
    expect(
      listMovesFiltersSchema.parse({
        search: ' 5% ',
        types: 'fire,water,grass',
        ailments: 'burn,sleep',
        traits: 'z-move,dynamax-move',
        sort: 'ailmentChance',
        dir: 'desc',
        page: '3',
      }),
    ).toEqual({
      search: '5\\%',
      types: ['fire', 'water', 'grass'],
      ailments: ['burn', 'sleep'],
      traits: ['z-move', 'dynamax-move'],
      sort: 'ailmentChance',
      dir: 'desc',
      page: 3,
    });
  });

  it.each([
    ['search', 'a'.repeat(51)],
    ['types', 'shadow'],
    ['ailments', 'love'],
    ['traits', 'shiny'],
    ['sort', 'pp'],
    ['dir', 'up'],
    ['page', '0'],
  ])('rejects %s set to "%s"', (key, value) => {
    const { error } = listMovesFiltersSchema.safeParse({ [key]: value });

    expect(error?.issues[0]?.path[0]).toBe(key);
  });
});
