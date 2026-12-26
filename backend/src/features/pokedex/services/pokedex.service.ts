import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { ListSpeciesQuery } from '../schemas/list-species-query.schema.js';
import type { Database } from '../../../database/types.js';
import {
  and,
  arrayContains,
  asc,
  desc,
  ilike,
  inArray,
  sql,
} from 'drizzle-orm';
import {
  buildPaginationData,
  paginationOffset,
} from '../../../common/utils/pagination.js';
import { species } from '../../../database/schemas/species.schema.js';

@Injectable()
export class PokedexService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async listSpecies(query: ListSpeciesQuery) {
    const where = and(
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

    const direction = query.dir === 'desc' ? desc : asc;

    const PER_PAGE = 50;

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

    return buildPaginationData({
      page: query.page,
      perPage: PER_PAGE,
      total,
      rows,
    });
  }

  async getSpecies(slug: string) {
    const record = await this.db.query.species.findFirst({
      where: {
        slug,
      },
      with: {
        evolutions: {
          orderBy: (evolution) =>
            sql`(select ${species.pokedexOrder} from ${species} where ${species.id} = ${evolution.intoSpeciesId})`,
          with: {
            into: {
              columns: {
                id: true,
                name: true,
                slug: true,
                portraits: true,
              },
            },
            evolutionItem: true,
          },
        },
        previousEvolutions: {
          orderBy: (evolution) =>
            sql`(select ${species.pokedexOrder} from ${species} where ${species.id} = ${evolution.fromSpeciesId})`,
          with: {
            from: {
              columns: {
                id: true,
                name: true,
                slug: true,
                portraits: true,
              },
            },
            evolutionItem: true,
          },
        },
        baseMoves: {
          orderBy: { name: 'asc' },
        },
      },
    });

    if (!record) {
      throw new NotFoundException();
    }

    return record;
  }
}
