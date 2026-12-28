import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc } from 'drizzle-orm';
import type { Area } from '../../../common/types/area.enum.js';
import { species } from '../../../database/schemas/species.schema.js';
import type { Database } from '../../../database/types.js';
import { livesInArea } from '../queries/lives-in-area.js';

@Injectable()
export class ExplorationListSpeciesService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  listSpecies(area: Area) {
    return this.db
      .select({
        slug: species.slug,
        name: species.name,
        types: species.types,
        portraits: species.portraits,
      })
      .from(species)
      .where(livesInArea(area))
      .orderBy(asc(species.pokedexOrder));
  }
}
