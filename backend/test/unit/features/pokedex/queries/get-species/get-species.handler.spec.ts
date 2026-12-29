import { NotFoundException } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { Pool } from 'pg';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { relations } from '../../../../../../src/database/relations.js';
import { GetSpeciesHandler } from '../../../../../../src/features/pokedex/queries/get-species/get-species.handler.js';
import { GetSpeciesQuery } from '../../../../../../src/features/pokedex/queries/get-species/get-species.query.js';
import type { CacheService } from '../../../../../../src/cache/cache.service.js';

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

const cache = {
  remember: (_key: string, _ttl: number, callback: () => unknown) => callback(),
} as unknown as CacheService;

describe('GetSpeciesHandler', () => {
  let handler: GetSpeciesHandler;

  beforeEach(() => {
    query.mockReset().mockResolvedValue({ rows: [] });
    handler = new GetSpeciesHandler(
      drizzle({ client: { query } as unknown as Pool, relations }),
      cache,
    );
  });

  describe('execute', () => {
    it('finds the species by slug', async () => {
      const sprites = { frontDefault: 'front.png' };
      const portraits = { regular: 'regular.png', shiny: null };

      // One value per selected column, in order, then one per relation.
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
            '-1',
            45,
            null,
            [],
            [],
            [],
          ],
        ],
      });

      await expect(
        handler.execute(new GetSpeciesQuery(USER_ID, 'mew')),
      ).resolves.toMatchObject({
        slug: 'mew',
        types: ['psychic'],
        portraits,
        traits: ['mythical'],
        evolutions: [],
        previousEvolutions: [],
        baseMoves: [],
        catchRatePercentage: null,
        genderRatio: null,
        previousSpecies: null,
        nextSpecies: null,
        catchStatistics: {
          global: { regular: 0, shiny: 0 },
          currentUser: { regular: 0, shiny: 0 },
        },
      });

      expect(sentQuery(0).text).toContain('"d0"."slug" = ');
      expect(sentQuery(0).params).toContain('mew');
    });

    it('throws when the species does not exist', async () => {
      await expect(
        handler.execute(new GetSpeciesQuery(USER_ID, 'missingno')),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
