import { HttpStatus, type INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { createApp } from '../../support/create-app.js';
import { signInAsNewUser } from '../../support/sign-in.js';
import { insertCaughtKirlia, insertPokedexData } from './pokedex.data.js';

describe('Pokédex (e2e)', () => {
  let app: INestApplication<Server> | undefined;
  let db: Database;
  let deleteCaughtPokemon: (() => Promise<void>) | undefined;
  let signedIn: { userId: string; cookie: string };

  const get = (path: string, query: Record<string, string> = {}) =>
    request(app!.getHttpServer())
      .get(path)
      .query(query)
      .set('Cookie', signedIn.cookie);

  beforeAll(async () => {
    const created = await createApp();
    app = created.app;
    db = created.db;
    await insertPokedexData(db);
    signedIn = await signInAsNewUser(app, db);
    deleteCaughtPokemon = await insertCaughtKirlia(db, signedIn.userId);
  });

  afterAll(async () => {
    await deleteCaughtPokemon?.();
    if (signedIn) await db.delete(users).where(eq(users.id, signedIn.userId));
    await app?.close();
  });

  it('requires a signed-in user', async () => {
    await request(app!.getHttpServer())
      .get('/pokedex/species')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  describe('GET /pokedex/species', () => {
    const listSlugs = async (query: Record<string, string>) => {
      const { body } = await get('/pokedex/species', query).expect(
        HttpStatus.OK,
      );
      const slugs = body.data.map(({ slug }: { slug: string }) => slug);

      return { total: body.total, slugs };
    };

    it('lists the first page in Pokédex order', async () => {
      const { body } = await get('/pokedex/species').expect(HttpStatus.OK);

      expect(body).toMatchObject({
        currentPage: 1,
        lastPage: 2,
        perPage: 50,
        from: 1,
        to: 50,
        total: 55,
      });
      expect(body.data).toHaveLength(50);
      expect(body.data[0]).toEqual({
        id: expect.any(String),
        slug: 'mew',
        name: 'Mew',
        types: ['psychic'],
        pokedexNumber: 151,
        generation: '1',
        portrait: 'mew.png',
        regularInBox: false,
        shinyInBox: false,
      });
      expect(body.data[1].slug).toBe('ralts');
    });

    it('lists the remaining species on the last page', async () => {
      const { body } = await get('/pokedex/species', { page: '2' }).expect(
        HttpStatus.OK,
      );

      expect(body).toMatchObject({ currentPage: 2, from: 51, to: 55 });
      expect(body.data.map(({ slug }: { slug: string }) => slug)).toEqual([
        'filler-46',
        'filler-47',
        'filler-48',
        'filler-49',
        'filler-50',
      ]);
    });

    it('returns an empty page past the last one', async () => {
      const { body } = await get('/pokedex/species', { page: '3' }).expect(
        HttpStatus.OK,
      );

      expect(body).toMatchObject({ from: null, to: null, total: 55, data: [] });
    });

    it.each([
      [
        'part of a name in any case',
        { search: 'GA' },
        ['gardevoir', 'gallade'],
      ],
      ['a wildcard as plain text', { search: '%' }, []],
      ['one type', { types: 'fighting' }, ['gallade']],
      [
        'species having both types',
        { types: 'fairy,psychic' },
        ['ralts', 'kirlia', 'gardevoir'],
      ],
      ['any of the generations', { generations: '1,4' }, ['mew', 'gallade']],
      ['a trait', { traits: 'mythical' }, ['mew']],
      [
        'every filter at once',
        { search: 'ga', types: 'psychic', generations: '3' },
        ['gardevoir'],
      ],
    ])('filters by %s', async (_, query, slugs) => {
      expect(await listSlugs(query)).toEqual({ total: slugs.length, slugs });
    });

    it.each([
      [{ sort: 'name' }, ['gallade', 'gardevoir', 'kirlia', 'mew', 'ralts']],
      [
        { sort: 'name', dir: 'desc' },
        ['ralts', 'mew', 'kirlia', 'gardevoir', 'gallade'],
      ],
      [{ dir: 'desc' }, ['gallade', 'gardevoir', 'kirlia', 'ralts', 'mew']],
    ])('sorts by %o', async (sort, slugs) => {
      const result = await listSlugs({ types: 'psychic', ...sort });

      expect(result.slugs).toEqual(slugs);
    });

    it("tells which species are in the user's own box", async () => {
      const { body } = await get('/pokedex/species', { search: 'kirlia' });

      expect(body.data[0]).toMatchObject({
        regularInBox: false,
        shinyInBox: true,
      });
    });

    it('rejects an invalid query', async () => {
      const { body } = await get('/pokedex/species', {
        types: 'shadow',
      }).expect(HttpStatus.UNPROCESSABLE_ENTITY);

      expect(body.message).toHaveProperty(['types.0']);
    });
  });

  describe('GET /pokedex/species/:slug', () => {
    it('returns the species with its evolution chain and base moves', async () => {
      const { body } = await get('/pokedex/species/kirlia').expect(
        HttpStatus.OK,
      );

      expect(body).toEqual({
        id: expect.any(String),
        slug: 'kirlia',
        name: 'Kirlia',
        types: ['psychic', 'fairy'],
        pokedexNumber: 281,
        genus: 'Kirlia Pokémon',
        textEntry: 'About Kirlia.',
        sprites: {
          backDefault: null,
          backFemale: null,
          backShiny: null,
          backShinyFemale: null,
          frontDefault: 'kirlia-front.png',
          frontFemale: null,
          frontShiny: null,
          frontShinyFemale: null,
        },
        portraits: { regular: 'kirlia.png', shiny: 'kirlia-shiny.png' },
        traits: [],
        generation: '3',
        catchRatePercentage: null,
        genderRatio: { male: 87.5, female: 12.5 },
        damageTaken: {
          bug: 1,
          dark: 1,
          dragon: 0,
          electric: 1,
          fairy: 1,
          fighting: 0.25,
          fire: 1,
          flying: 1,
          ghost: 2,
          grass: 1,
          ground: 1,
          ice: 1,
          normal: 1,
          poison: 2,
          psychic: 0.5,
          rock: 1,
          steel: 2,
          water: 1,
        },
        previousSpecies: {
          name: 'Ralts',
          slug: 'ralts',
          pokedexNumber: 280,
          portrait: 'ralts.png',
        },
        nextSpecies: {
          name: 'Gardevoir',
          slug: 'gardevoir',
          pokedexNumber: 282,
          portrait: 'gardevoir.png',
        },
        catchStatistics: {
          global: { regular: 1, shiny: 2 },
          currentUser: { regular: 0, shiny: 1 },
        },
        evolutionChain: {
          previous: [
            {
              species: { name: 'Ralts', slug: 'ralts', portrait: 'ralts.png' },
              minLevel: 20,
              gender: null,
              evolutionItem: null,
            },
          ],
          into: [
            {
              species: {
                name: 'Gardevoir',
                slug: 'gardevoir',
                portrait: 'gardevoir.png',
              },
              minLevel: 30,
              gender: null,
              evolutionItem: null,
            },
            {
              species: {
                name: 'Gallade',
                slug: 'gallade',
                portrait: 'gallade.png',
              },
              minLevel: null,
              gender: 'male',
              evolutionItem: { name: 'Dawn Stone', sprite: 'dawn-stone.png' },
            },
          ],
        },
        baseMoves: [
          {
            id: expect.any(String),
            name: 'Hypnosis',
            type: 'psychic',
            category: 'ailment',
            power: null,
            accuracy: 60,
            ailment: 'sleep',
            ailmentChance: 100,
            flinchChance: null,
            isZMove: false,
            isDynamaxMove: false,
          },
          {
            id: expect.any(String),
            name: 'Psychic',
            type: 'psychic',
            category: 'damage',
            power: 90,
            accuracy: 100,
            ailment: null,
            ailmentChance: null,
            flinchChance: null,
            isZMove: false,
            isDynamaxMove: false,
          },
        ],
      });
    });

    it('returns empty lists for a species with no evolutions or moves', async () => {
      const { body } = await get('/pokedex/species/mew').expect(HttpStatus.OK);

      expect(body.evolutionChain).toEqual({ previous: [], into: [] });
      expect(body.baseMoves).toEqual([]);
    });

    it('has no neighbour before the first and after the last species', async () => {
      const first = await get('/pokedex/species/mew');
      const last = await get('/pokedex/species/filler-50');

      expect(first.body.previousSpecies).toBeNull();
      expect(first.body.nextSpecies.slug).toBe('ralts');
      expect(last.body.previousSpecies.slug).toBe('filler-49');
      expect(last.body.nextSpecies).toBeNull();
    });

    it('responds with 404 for an unknown species', async () => {
      const response = await get('/pokedex/species/missingno').expect(
        HttpStatus.NOT_FOUND,
      );

      expect(response.body.message).toBe('Species not found.');
    });
  });

  describe('GET /pokedex/autocomplete', () => {
    const autocomplete = (search: string) =>
      get('/pokedex/autocomplete', { search }).expect(HttpStatus.OK);

    it('finds species by part of their name, in Pokédex order', async () => {
      const { body } = await autocomplete('GA');

      expect(body).toEqual([
        {
          name: 'Gardevoir',
          slug: 'gardevoir',
          pokedexNumber: 282,
          portrait: 'gardevoir.png',
        },
        expect.objectContaining({ slug: 'gallade' }),
      ]);
    });

    it('returns five options at most, and none without a search', async () => {
      expect((await autocomplete('filler')).body).toHaveLength(5);
      expect((await autocomplete(' ')).body).toEqual([]);
    });
  });
});
