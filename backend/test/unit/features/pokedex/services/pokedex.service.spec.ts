import { NotFoundException } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { Pool } from 'pg';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { relations } from '../../../../../src/database/relations.js';
import { PokedexService } from '../../../../../src/features/pokedex/services/pokedex.service.js';
import { listSpeciesQuerySchema } from '../../../../../src/features/pokedex/schemas/list-species-query.schema.js';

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

describe('PokedexService', () => {
  let service: PokedexService;

  beforeEach(() => {
    query.mockReset().mockResolvedValue({ rows: [] });
    service = new PokedexService(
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
        .mockResolvedValueOnce({ rows: [['101']] });

      const result = await service.listSpecies(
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
          },
        ],
      });
      expect(sentQuery(0).params).toEqual([50, 100]);
    });

    it('does not filter by default and sorts by pokedex order', async () => {
      await service.listSpecies(listSpeciesQuerySchema.parse({}));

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
      await service.listSpecies(listSpeciesQuerySchema.parse(filter));

      expect(sentQuery(0).text).toContain(` where ${sql}`);
      expect(sentQuery(0).params).toEqual([...params, 50, 0]);
      expect(sentQuery(1).text).toContain(` where ${sql}`);
      expect(sentQuery(1).params).toEqual(params);
    });

    it('requires every filter when several are given', async () => {
      await service.listSpecies(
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
      await service.listSpecies(listSpeciesQuerySchema.parse(sort));

      expect(sentQuery(0).text).toContain(`order by ${sql} limit`);
    });
  });

  describe('getSpecies', () => {
    it('finds the species by slug', async () => {
      const sprites = { frontDefault: 'front.png' };
      const portraits = { regular: 'regular.png', shiny: null };

      // One value per column in table order, then one per relation.
      query.mockResolvedValueOnce({
        rows: [
          [
            'id-1',
            'mew',
            'Mew',
            '{psychic}',
            151,
            151,
            'New Species',
            'Rare.',
            sprites,
            portraits,
            ['mythical'],
            '1',
            45,
            '-1',
            false,
            1,
            null,
            null,
            '2026-01-01 00:00:00+00',
            null,
            [],
            [],
            [],
          ],
        ],
      });

      await expect(service.getSpecies('mew')).resolves.toMatchObject({
        slug: 'mew',
        types: ['psychic'],
        portraits,
        traits: ['mythical'],
        evolutions: [],
        previousEvolutions: [],
        baseMoves: [],
      });

      expect(sentQuery(0).text).toContain('"d0"."slug" = ');
      expect(sentQuery(0).params).toContain('mew');
    });

    it('throws when the species does not exist', async () => {
      await expect(service.getSpecies('missingno')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
