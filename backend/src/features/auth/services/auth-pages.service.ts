import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, inArray, isNotNull, sql } from 'drizzle-orm';
import { regionOf } from '../../../common/utils/region.js';
import gameConfig from '../../../config/game.config.js';
import { species } from '../../../database/schemas/species.schema.js';
import type { Database } from '../../../database/types.js';

const LAYOUT_SPRITE_COUNT = 49;

export interface StarterRegion {
  name: string;
  starters: { slug: string; name: string; portrait: string | null }[];
}

@Injectable()
export class AuthPagesService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async listStarterRegions(): Promise<StarterRegion[]> {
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
  }

  async listLayoutSprites() {
    const frontDefault = sql<string>`${species.sprites}->>'frontDefault'`;
    const frontShiny = sql<string>`${species.sprites}->>'frontShiny'`;

    const rows = await this.db
      .select({ frontDefault, frontShiny })
      .from(species)
      .where(and(isNotNull(frontDefault), isNotNull(frontShiny)))
      .orderBy(sql`random()`)
      .limit(LAYOUT_SPRITE_COUNT);

    return rows.map((sprites) =>
      Math.random() * 100 < this.game.pokemon.shinyChance
        ? sprites.frontShiny
        : sprites.frontDefault,
    );
  }
}
