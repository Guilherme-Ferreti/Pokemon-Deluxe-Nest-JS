import {
  HttpStatus,
  type INestApplication,
  NotFoundException,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import { damageTakenByType } from '../../../../../src/features/pokemon/mechanics/type-effectiveness.js';
import { PokedexController } from '../../../../../src/features/pokedex/controllers/pokedex.controller.js';
import { GetSpeciesQuery } from '../../../../../src/features/pokedex/queries/get-species/get-species.query.js';
import { ListSpeciesQuery } from '../../../../../src/features/pokedex/queries/list-species/list-species.query.js';

const USER_ID = '01980000-0000-7000-8000-000000000009';

// Where `@CurrentUser()` finds the user the authentication guard signed in.
const AUTH_STATE = Symbol.for('nestjs.authentication.state');

const mew = {
  id: '01980000-0000-7000-8000-000000000001',
  slug: 'mew',
  name: 'Mew',
  types: ['psychic'],
  pokedexNumber: 151,
  generation: '1',
};

const presence = { regularInBox: true, shinyInBox: false };

const portraits = { regular: 'regular.png', shiny: 'shiny.png' };

const damageTaken = damageTakenByType([PokemonType.Psychic]);

describe('PokedexController', () => {
  const queryBus = { execute: vi.fn() };
  let app: INestApplication<Server>;

  beforeEach(async () => {
    vi.resetAllMocks();

    const module = await Test.createTestingModule({
      controllers: [PokedexController],
      providers: [{ provide: QueryBus, useValue: queryBus }],
    }).compile();

    app = module.createNestApplication();
    app.use((request: object, _: unknown, next: () => void) => {
      Object.assign(request, { [AUTH_STATE]: { user: { id: USER_ID } } });
      next();
    });
    app.useGlobalPipes(
      new StandardSchemaValidationPipe({
        errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      }),
    );
    await app.init();
  });

  afterEach(() => app.close());

  describe('GET /pokedex/species', () => {
    it('dispatches the parsed filters and serializes the page', async () => {
      const page = {
        currentPage: 2,
        lastPage: 2,
        perPage: 50,
        from: 51,
        to: 51,
        total: 51,
      };
      queryBus.execute.mockResolvedValue({
        ...page,
        data: [{ ...mew, ...presence, portraits }],
      });

      const response = await request(app.getHttpServer())
        .get('/pokedex/species')
        .query({ types: 'psychic,fairy', page: '2' })
        .expect(HttpStatus.OK);

      expect(queryBus.execute).toHaveBeenCalledExactlyOnceWith(
        new ListSpeciesQuery(USER_ID, {
          types: [PokemonType.Psychic, PokemonType.Fairy],
          sort: 'pokedexOrder',
          dir: 'asc',
          page: 2,
        }),
      );
      expect(response.body).toEqual({
        ...page,
        data: [{ ...mew, ...presence, portrait: 'regular.png' }],
      });
    });

    it('rejects an invalid query without dispatching', async () => {
      await request(app.getHttpServer())
        .get('/pokedex/species')
        .query({ page: '0' })
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);

      expect(queryBus.execute).not.toHaveBeenCalled();
    });
  });

  describe('GET /pokedex/species/:slug', () => {
    it('dispatches the slug and serializes the species', async () => {
      const details = {
        ...mew,
        genus: 'New Species Pokémon',
        textEntry: 'So rare that it is still said to be a mirage.',
        sprites: {
          backDefault: null,
          backFemale: null,
          backShiny: null,
          backShinyFemale: null,
          frontDefault: 'front.png',
          frontFemale: null,
          frontShiny: null,
          frontShinyFemale: null,
        },
        portraits,
        traits: ['mythical'],
        catchRatePercentage: 17.65,
        genderRatio: null,
        damageTaken,
        previousSpecies: null,
        nextSpecies: null,
        catchStatistics: {
          global: { regular: 3, shiny: 1 },
          currentUser: { regular: 1, shiny: 0 },
        },
        baseMoves: [],
      };
      queryBus.execute.mockResolvedValue({
        ...details,
        pokedexOrder: 151,
        previousEvolutions: [],
        evolutions: [],
      });

      const response = await request(app.getHttpServer())
        .get('/pokedex/species/mew')
        .expect(HttpStatus.OK);

      expect(queryBus.execute).toHaveBeenCalledExactlyOnceWith(
        new GetSpeciesQuery(USER_ID, 'mew'),
      );
      expect(response.body).toEqual({
        ...details,
        evolutionChain: { previous: [], into: [] },
      });
    });

    it('responds with 404 when the species does not exist', async () => {
      queryBus.execute.mockRejectedValue(new NotFoundException());

      await request(app.getHttpServer())
        .get('/pokedex/species/missingno')
        .expect(HttpStatus.NOT_FOUND);
    });
  });
});
