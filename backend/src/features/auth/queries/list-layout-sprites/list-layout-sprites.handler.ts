import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, isNotNull, sql } from 'drizzle-orm';
import { CacheService } from '../../../../cache/cache.service.js';
import gameConfig from '../../../../config/game.config.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import { hours } from '@nestjs/throttler';
import { ListLayoutSpritesQuery } from './list-layout-sprites.query.js';

@QueryHandler(ListLayoutSpritesQuery)
export class ListLayoutSpritesHandler implements IQueryHandler<ListLayoutSpritesQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly cache: CacheService,
  ) {}

  async execute() {
    const callback = async () => {
      const frontDefault = sql<string>`${species.sprites}->>'frontDefault'`;
      const frontShiny = sql<string>`${species.sprites}->>'frontShiny'`;

      const sprites = await this.db
        .select({ frontDefault, frontShiny })
        .from(species)
        .where(and(isNotNull(frontDefault), isNotNull(frontShiny)))
        .orderBy(sql`random()`)
        .limit(49);

      return sprites.map(({ frontDefault, frontShiny }) =>
        Math.random() * 100 < this.game.pokemon.shinyChance
          ? frontShiny
          : frontDefault,
      );
    };

    return this.cache.remember('auth:layout-sprites', hours(24), callback);
  }
}
