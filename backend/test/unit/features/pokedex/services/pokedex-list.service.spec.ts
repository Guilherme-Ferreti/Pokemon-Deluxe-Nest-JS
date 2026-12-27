import { drizzle } from 'drizzle-orm/node-postgres';
import type { Pool } from 'pg';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { relations } from '../../../../../src/database/relations.js';
import { PokedexListService } from '../../../../../src/features/pokedex/services/pokedex-list.service.js';
import { listSpeciesQuerySchema } from '../../../../../src/features/pokedex/schemas/list-species-query.schema.js';

const USER_ID = '01980000-0000-7000-8000-000000000009';

// Drizzle builds the real SQL; only the Postgres client is replaced.
const query =
  vi.fn<
    (
      config: { text: string },
      params: unknown[],
    ) => Promise<{ rows: unknown[] }>
  >();

const sentQuery = (index: number) => {
  const [{ text }, params] = query.mock.calls[index];

  return { text, params };
};

describe('PokedexListService', () => {
  let service: PokedexListService;

  beforeEach(() => {
    query.mockReset().mockResolvedValue({ rows: [] });
    service = new PokedexListService(
      drizzle({ client: { query } as unknown as Pool, relations }),
    );
  });

  describe('listSpecies', () => {
    it('returns the rows with the pagination data', async () => {
      const portraits = { regular: 'regular.png', shiny: null };

      query
        .mockResolvedValueOnce({
          rows: [['id-1', 'mew', 'Mew', '{psychic}', 151, portraits, '1']],
        })
        .mockResolvedValueOnce({ rows: [['101']] })
        .mockResolvedValueOnce({ rows: [['id-1', true]] });

      const result = await service.listSpecies(
        USER_ID,
        listSpeciesQuerySchema.parse({ page: '3' }),
      );

      expect(result).toEqual({
        currentPage: 3,
        lastPage: 3,
        perPage: 50,
        from: 101,
        to: 101,
        total: 101,
        data: [
          {
            id: 'id-1',
            slug: 'mew',
            name: 'Mew',
            types: ['psychic'],
            pokedexNumber: 151,
            portraits,
            generation: '1',
            regularInBox: false,
            shinyInBox: true,
          },
        ],
      });
      expect(sentQuery(2).params).toEqual([USER_ID, 'id-1']);
      expect(sentQuery(0).params).toEqual([50, 100]);
    });

    it('does not filter by default and sorts by pokedex order', async () => {
      await service.listSpecies(USER_ID, listSpeciesQuerySchema.parse({}));

      expect(sentQuery(0).text).not.toContain(' where ');
      expect(sentQuery(0).text).toContain(
        'order by "species"."pokedex_order" asc limit',
      );
      expect(sentQuery(1).text).not.toContain(' where ');
    });

    it.each([
      [{ search: 'char' }, '"species"."name" ilike $1', ['%char%']],
      [
        { types: 'fire,flying' },
        '"species"."types" @> $1',
        ['{"fire","flying"}'],
      ],
      [
        { generations: '1,2' },
        '"species"."generation" in ($1, $2)',
        ['1', '2'],
      ],
      [{ traits: 'mega' }, '"species"."traits" @> $1', ['["mega"]']],
    ])('filters the rows and the total by %o', async (filter, sql, params) => {
      await service.listSpecies(USER_ID, listSpeciesQuerySchema.parse(filter));

      expect(sentQuery(0).text).toContain(` where ${sql}`);
      expect(sentQuery(0).params).toEqual([...params, 50, 0]);
      expect(sentQuery(1).text).toContain(` where ${sql}`);
      expect(sentQuery(1).params).toEqual(params);
    });

    it('requires every filter when several are given', async () => {
      await service.listSpecies(
        USER_ID,
        listSpeciesQuerySchema.parse({ search: 'char', generations: '1' }),
      );

      expect(sentQuery(0).text).toContain(
        '("species"."name" ilike $1) and ("species"."generation" in ($2))',
      );
    });

    it.each([
      [{ dir: 'desc' }, '"species"."pokedex_order" desc'],
      [
        { sort: 'name', dir: 'desc' },
        '"species"."name" desc, "species"."pokedex_order" asc',
      ],
    ])('sorts by %o', async (sort, sql) => {
      await service.listSpecies(USER_ID, listSpeciesQuerySchema.parse(sort));

      expect(sentQuery(0).text).toContain(`order by ${sql} limit`);
    });
  });
});
