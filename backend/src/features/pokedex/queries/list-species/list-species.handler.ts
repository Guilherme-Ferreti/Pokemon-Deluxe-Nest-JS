import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, arrayContains, asc, desc, eq, ilike, inArray } from 'drizzle-orm';
import {
  buildPaginationData,
  paginationOffset,
} from '../../../../common/utils/pagination.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import type { ListSpeciesFilters } from '../../schemas/filters/list-species-filters.schema.js';
import { ListSpeciesQuery } from './list-species.query.js';

const PER_PAGE = 50;

@QueryHandler(ListSpeciesQuery)
export class ListSpeciesHandler implements IQueryHandler<ListSpeciesQuery> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ userId, filters }: ListSpeciesQuery) {
    const where = this.buildFilters(filters);
    const direction = filters.dir === 'desc' ? desc : asc;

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
        ...(filters.sort === 'name'
          ? [direction(species.name), asc(species.pokedexOrder)]
          : [direction(species.pokedexOrder)]),
      )
      .limit(PER_PAGE)
      .offset(paginationOffset({ page: filters.page, perPage: PER_PAGE }));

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
      page: filters.page,
      perPage: PER_PAGE,
      total,
      rows: rows.map((row) => ({
        ...row,
        regularInBox: isInBox(row.id, false),
        shinyInBox: isInBox(row.id, true),
      })),
    });
  }

  private buildFilters(filters: ListSpeciesFilters) {
    return and(
      filters.search ? ilike(species.name, `%${filters.search}%`) : undefined,
      filters.types?.length
        ? arrayContains(species.types, filters.types)
        : undefined,
      filters.generations?.length
        ? inArray(species.generation, filters.generations)
        : undefined,
      filters.traits?.length
        ? arrayContains(species.traits, filters.traits)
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
