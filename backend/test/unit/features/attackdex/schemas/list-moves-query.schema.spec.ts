import { describe, expect, it } from 'vitest';
import { listMovesQuerySchema } from '../../../../../src/features/attackdex/schemas/list-moves-query.schema.js';

describe('listMovesQuerySchema', () => {
  it('applies the defaults', () => {
    expect(listMovesQuerySchema.parse({})).toEqual({
      sort: 'name',
      dir: 'asc',
      page: 1,
    });
  });

  it('parses every filter', () => {
    expect(
      listMovesQuerySchema.parse({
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
    const { error } = listMovesQuerySchema.safeParse({ [key]: value });

    expect(error?.issues[0]?.path[0]).toBe(key);
  });
});
