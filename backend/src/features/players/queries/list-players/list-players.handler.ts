import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, countDistinct, desc, ilike, inArray, sql } from 'drizzle-orm';
import {
  buildPaginationData,
  paginationOffset,
} from '../../../../common/utils/pagination.js';
import gameConfig from '../../../../config/game.config.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import { users } from '../../../../database/schemas/users.schema.js';
import type { Database } from '../../../../database/types.js';
import { ListPlayersQuery } from './list-players.query.js';

@QueryHandler(ListPlayersQuery)
export class ListPlayersHandler implements IQueryHandler<ListPlayersQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async execute({ filters: { search, page } }: ListPlayersQuery) {
    const perPage = this.game.social.playersPageSize;
    const where = search ? ilike(users.username, `%${search}%`) : undefined;

    const [players, total, speciesCount] = await Promise.all([
      this.db
        .select({
          id: users.id,
          username: users.username,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(where)
        .orderBy(
          ...(search
            ? [asc(sql`lower(${users.username})`), asc(users.username)]
            : [desc(users.createdAt), desc(users.id)]),
        )
        .limit(perPage)
        .offset(paginationOffset({ page, perPage })),
      this.db.$count(users, where),
      this.db.$count(species),
    ]);

    const pokedexCounts = await this.countPokedexes(
      players.map(({ id }) => id),
    );

    return buildPaginationData({
      page,
      perPage,
      total,
      rows: players.map((player) => ({
        ...player,
        pokedexCount: pokedexCounts.get(player.id) ?? 0,
        speciesCount,
      })),
    });
  }

  private async countPokedexes(userIds: string[]) {
    if (userIds.length === 0) return new Map<string, number>();

    const rows = await this.db
      .select({
        userId: pokemon.userId,
        pokedexCount: countDistinct(pokemon.speciesId),
      })
      .from(pokemon)
      .where(inArray(pokemon.userId, userIds))
      .groupBy(pokemon.userId);

    return new Map(rows.map((row) => [row.userId, row.pokedexCount]));
  }
}
