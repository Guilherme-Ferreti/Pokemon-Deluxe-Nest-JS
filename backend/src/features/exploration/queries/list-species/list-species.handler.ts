import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc } from 'drizzle-orm';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import { livesInArea } from '../../utils/lives-in-area.js';
import { ListSpeciesQuery } from './list-species.query.js';

@QueryHandler(ListSpeciesQuery)
export class ListSpeciesHandler implements IQueryHandler<ListSpeciesQuery> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ area }: ListSpeciesQuery) {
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
