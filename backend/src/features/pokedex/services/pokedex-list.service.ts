import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, arrayContains, asc, desc, eq, ilike, inArray } from 'drizzle-orm';
import {
  buildPaginationData,
  paginationOffset,
} from '../../../common/utils/pagination.js';
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import type { Database } from '../../../database/types.js';
import type { ListSpeciesQuery } from '../schemas/list-species-query.schema.js';

const PER_PAGE = 50;

@Injectable()
export class PokedexListService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async listSpecies(userId: string, query: ListSpeciesQuery) {
    const where = this.buildFilters(query);
    const direction = query.dir === 'desc' ? desc : asc;

    const rows = await this.db
      .select({
        id: species.id,
        slug: species.slug,
        name: species.name,
        types: species.types,
        pokedexNumber: species.pokedexNumber,
        portraits: species.portraits,
        generation: species.generation,
      })
      .from(species)
      .where(where)
      .orderBy(
        ...(query.sort === 'name'
          ? [direction(species.name), asc(species.pokedexOrder)]
          : [direction(species.pokedexOrder)]),
      )
      .limit(PER_PAGE)
      .offset(paginationOffset({ page: query.page, perPage: PER_PAGE }));

    const total = await this.db.$count(species, where);

    const owned = await this.listOwned(
      userId,
      rows.map(({ id }) => id),
    );

    const isInBox = (speciesId: string, isShiny: boolean) =>
      owned.some(
        (row) => row.speciesId === speciesId && row.isShiny === isShiny,
      );

    return buildPaginationData({
      page: query.page,
      perPage: PER_PAGE,
      total,
      rows: rows.map((row) => ({
        ...row,
        regularInBox: isInBox(row.id, false),
        shinyInBox: isInBox(row.id, true),
      })),
    });
  }

  private buildFilters(query: ListSpeciesQuery) {
    return and(
      query.search ? ilike(species.name, `%${query.search}%`) : undefined,
      query.types?.length
        ? arrayContains(species.types, query.types)
        : undefined,
      query.generations?.length
        ? inArray(species.generation, query.generations)
        : undefined,
      query.traits?.length
        ? arrayContains(species.traits, query.traits)
        : undefined,
    );
  }

  private async listOwned(userId: string, speciesIds: string[]) {
    if (speciesIds.length === 0) return [];

    return this.db
      .selectDistinct({
        speciesId: pokemon.speciesId,
        isShiny: pokemon.isShiny,
      })
      .from(pokemon)
      .where(
        and(eq(pokemon.userId, userId), inArray(pokemon.speciesId, speciesIds)),
      );
  }
}
