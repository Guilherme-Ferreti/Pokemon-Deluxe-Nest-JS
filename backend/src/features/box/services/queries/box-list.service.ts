import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  and,
  arrayContains,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  isNotNull,
} from 'drizzle-orm';
import { PokemonTrait } from '../../../../common/types/pokemon-trait.enum.js';
import {
  buildPaginationData,
  paginationOffset,
} from '../../../../common/utils/pagination.js';
import { moves } from '../../../../database/schemas/moves.schema.js';
import { pokemonMoves } from '../../../../database/schemas/pokemon-moves.schema.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import type { ListBoxQuery } from '../../schemas/list-box-query.schema.js';

const PER_PAGE = 12;

const SORT_COLUMNS = {
  caughtAt: pokemon.caughtAt,
  experience: pokemon.experience,
  level: pokemon.level,
  pokedexOrder: species.pokedexOrder,
};

@Injectable()
export class BoxListService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async listPokemon(userId: string, query: ListBoxQuery) {
    const where = this.buildFilters(userId, query);
    const direction = query.dir === 'desc' ? desc : asc;

    const rows = await this.db
      .select({
        id: pokemon.id,
        gender: pokemon.gender,
        isShiny: pokemon.isShiny,
        level: pokemon.level,
        experience: pokemon.experience,
        inParty: pokemon.inParty,
        isOnTradeHold: pokemon.isOnTradeHold,
        species: {
          slug: species.slug,
          name: species.name,
          types: species.types,
          sprites: species.sprites,
        },
      })
      .from(pokemon)
      .innerJoin(species, eq(species.id, pokemon.speciesId))
      .where(where)
      .orderBy(direction(SORT_COLUMNS[query.sort]), asc(pokemon.id))
      .limit(PER_PAGE)
      .offset(paginationOffset({ page: query.page, perPage: PER_PAGE }));

    const [{ total }] = await this.db
      .select({ total: count() })
      .from(pokemon)
      .innerJoin(species, eq(species.id, pokemon.speciesId))
      .where(where);

    const activeMoves = await this.listActiveMoves(rows.map(({ id }) => id));

    return buildPaginationData({
      page: query.page,
      perPage: PER_PAGE,
      total,
      rows: rows.map((row) => ({
        ...row,
        moves: activeMoves.filter(({ pokemonId }) => pokemonId === row.id),
      })),
    });
  }

  private buildFilters(userId: string, query: ListBoxQuery) {
    const speciesTraits = query.traits?.filter(
      (trait) => trait !== PokemonTrait.Shiny,
    );

    return and(
      eq(pokemon.userId, userId),
      query.search ? ilike(species.name, `%${query.search}%`) : undefined,
      query.types?.length
        ? arrayContains(species.types, query.types)
        : undefined,
      query.generations?.length
        ? inArray(species.generation, query.generations)
        : undefined,
      query.traits?.includes(PokemonTrait.Shiny)
        ? eq(pokemon.isShiny, true)
        : undefined,
      speciesTraits?.length
        ? arrayContains(species.traits, speciesTraits)
        : undefined,
    );
  }

  private async listActiveMoves(pokemonIds: string[]) {
    if (pokemonIds.length === 0) return [];

    return this.db
      .select({ pokemonId: pokemonMoves.pokemonId, name: moves.name })
      .from(pokemonMoves)
      .innerJoin(moves, eq(moves.id, pokemonMoves.moveId))
      .where(
        and(
          inArray(pokemonMoves.pokemonId, pokemonIds),
          isNotNull(pokemonMoves.slot),
        ),
      )
      .orderBy(asc(pokemonMoves.slot));
  }
}
