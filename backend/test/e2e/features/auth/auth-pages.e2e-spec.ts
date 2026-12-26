import { HttpStatus, type INestApplication } from '@nestjs/common';
import { inArray } from 'drizzle-orm';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Generation } from '../../../../src/common/types/generation.enum.js';
import type { SpeciesSprites } from '../../../../src/common/types/species-sprites.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { buildSpecies } from '../pokedex/pokedex.data.js';

const frontSprites = (
  frontDefault: string | null,
  frontShiny: string | null,
): SpeciesSprites => ({
  backDefault: null,
  backFemale: null,
  backShiny: null,
  backShinyFemale: null,
  frontDefault,
  frontFemale: null,
  frontShiny,
  frontShinyFemale: null,
});

describe('Auth pages (e2e)', () => {
  let app: INestApplication<Server>;
  let db: Database;
  let speciesIds: string[];

  const get = (path: string) => request(app.getHttpServer()).get(path);

  beforeAll(async () => {
    ({ app, db } = await createApp());

    // Not in Pokédex order, to prove the starters are sorted.
    const inserted = await db
      .insert(species)
      .values([
        buildSpecies('Chikorita', 152, {
          generation: Generation.Two,
          sprites: frontSprites(null, 'chikorita-shiny.png'),
        }),
        buildSpecies('Charmander', 4, {
          sprites: frontSprites('charmander.png', 'charmander-shiny.png'),
        }),
        buildSpecies('Bulbasaur', 1, {
          sprites: frontSprites('bulbasaur.png', null),
        }),
        // Not a starter.
        buildSpecies('Pidgey', 16, {
          sprites: frontSprites('pidgey.png', 'pidgey-shiny.png'),
        }),
      ])
      .returning({ id: species.id });
    speciesIds = inserted.map(({ id }) => id);
  });

  // The other e2e files share this database.
  afterAll(async () => {
    if (speciesIds) {
      await db.delete(species).where(inArray(species.id, speciesIds));
    }
    await app?.close();
  });

  it('lists the starters by region, in Pokédex order, to guests', async () => {
    const { body } = await get('/auth/starters').expect(HttpStatus.OK);

    expect(body).toEqual([
      {
        name: 'Kanto',
        starters: [
          { slug: 'bulbasaur', name: 'Bulbasaur', portrait: 'bulbasaur.png' },
          {
            slug: 'charmander',
            name: 'Charmander',
            portrait: 'charmander.png',
          },
        ],
      },
      {
        name: 'Johto',
        starters: [
          { slug: 'chikorita', name: 'Chikorita', portrait: 'chikorita.png' },
        ],
      },
    ]);
  });

  it('lists sprites of species that have both front sprites to guests', async () => {
    const { body } = await get('/auth/layout-sprites').expect(HttpStatus.OK);

    expect(body).toHaveLength(2);
    expect(body).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^charmander(-shiny)?\.png$/),
        expect.stringMatching(/^pidgey(-shiny)?\.png$/),
      ]),
    );
  });
});
