import { describe, expect, it } from 'vitest';
import { listBoxQuerySchema } from '../../../../../src/features/box/schemas/list-box-query.schema.js';

describe('listBoxQuerySchema', () => {
  it('applies the defaults', () => {
    expect(listBoxQuerySchema.parse({})).toEqual({
      sort: 'caughtAt',
      dir: 'desc',
      page: 1,
    });
  });

  it('parses every filter', () => {
    expect(
      listBoxQuerySchema.parse({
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
    const { error } = listBoxQuerySchema.safeParse({ [key]: value });

    expect(error?.issues[0]?.path[0]).toBe(key);
  });
});
