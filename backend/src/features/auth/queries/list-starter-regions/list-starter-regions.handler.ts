import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, inArray } from 'drizzle-orm';
import { CacheService } from '../../../../cache/cache.service.js';
import { regionOf } from '../../../../common/utils/region.js';
import gameConfig from '../../../../config/game.config.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import { hours } from '@nestjs/throttler';
import {
  type StarterRegion,
  ListStarterRegionsQuery,
} from './list-starter-regions.query.js';

@QueryHandler(ListStarterRegionsQuery)
export class ListStarterRegionsHandler implements IQueryHandler<ListStarterRegionsQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly cache: CacheService,
  ) {}

  async execute() {
    const callback = async () => {
      const rows = await this.db
        .select({
          slug: species.slug,
          name: species.name,
          portraits: species.portraits,
          generation: species.generation,
        })
        .from(species)
        .where(inArray(species.slug, this.game.registration.starters))
        .orderBy(asc(species.pokedexOrder));

      const regions = new Map<string, StarterRegion>();

      for (const { slug, name, portraits, generation } of rows) {
        const regionName = regionOf(generation);
        const region = regions.get(regionName) ?? {
          name: regionName,
          starters: [],
        };

        region.starters.push({ slug, name, portrait: portraits.regular });
        regions.set(regionName, region);
      }

      return [...regions.values()];
    };

    return this.cache.remember('auth:starters', hours(24), callback);
  }
}
