import {
  HttpStatus,
  type INestApplication,
  NotFoundException,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PokedexController } from '../../../../src/features/pokedex/pokedex.controller.js';
import { PokedexService } from '../../../../src/features/pokedex/services/pokedex.service.js';

const mew = {
  id: '01980000-0000-7000-8000-000000000001',
  slug: 'mew',
  name: 'Mew',
  types: ['psychic'],
  pokedexNumber: 151,
  generation: '1',
};

const portraits = { regular: 'regular.png', shiny: 'shiny.png' };

describe('PokedexController', () => {
  const pokedexService = { listSpecies: vi.fn(), getSpecies: vi.fn() };
  let app: INestApplication<Server>;

  beforeEach(async () => {
    pokedexService.listSpecies.mockReset();
    pokedexService.getSpecies.mockReset();

    const module = await Test.createTestingModule({
      controllers: [PokedexController],
      providers: [{ provide: PokedexService, useValue: pokedexService }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new StandardSchemaValidationPipe({
        errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      }),
    );
    await app.init();
  });

  afterEach(() => app.close());

  describe('GET /pokedex/species', () => {
    it('passes the parsed query to the service and serializes the page', async () => {
      const page = {
        currentPage: 2,
        lastPage: 2,
        perPage: 50,
        from: 51,
        to: 51,
        total: 51,
      };
      pokedexService.listSpecies.mockResolvedValue({
        ...page,
        data: [{ ...mew, portraits }],
      });

      const response = await request(app.getHttpServer())
        .get('/pokedex/species')
        .query({ types: 'psychic,fairy', page: '2' })
        .expect(HttpStatus.OK);

      expect(pokedexService.listSpecies).toHaveBeenCalledExactlyOnceWith({
        types: ['psychic', 'fairy'],
        sort: 'pokedexOrder',
        dir: 'asc',
        page: 2,
      });
      expect(response.body).toEqual({
        ...page,
        data: [{ ...mew, portrait: 'regular.png' }],
      });
    });

    it('rejects an invalid query without calling the service', async () => {
      await request(app.getHttpServer())
        .get('/pokedex/species')
        .query({ page: '0' })
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);

      expect(pokedexService.listSpecies).not.toHaveBeenCalled();
    });
  });

  describe('GET /pokedex/species/:slug', () => {
    it('passes the slug to the service and serializes the species', async () => {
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
        catchRate: 45,
        genderRate: '-1',
        baseMoves: [],
      };
      pokedexService.getSpecies.mockResolvedValue({
        ...details,
        pokedexOrder: 151,
        previousEvolutions: [],
        evolutions: [],
      });

      const response = await request(app.getHttpServer())
        .get('/pokedex/species/mew')
        .expect(HttpStatus.OK);

      expect(pokedexService.getSpecies).toHaveBeenCalledExactlyOnceWith('mew');
      expect(response.body).toEqual({
        ...details,
        evolutionChain: { previous: [], into: [] },
      });
    });

    it('responds with 404 when the species does not exist', async () => {
      pokedexService.getSpecies.mockRejectedValue(new NotFoundException());

      await request(app.getHttpServer())
        .get('/pokedex/species/missingno')
        .expect(HttpStatus.NOT_FOUND);
    });
  });
});
