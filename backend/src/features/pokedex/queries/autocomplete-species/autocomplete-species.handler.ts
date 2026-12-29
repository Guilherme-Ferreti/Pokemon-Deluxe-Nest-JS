import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, ilike } from 'drizzle-orm';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import { AutocompleteSpeciesQuery } from './autocomplete-species.query.js';

const MAX_OPTIONS = 5;

@QueryHandler(AutocompleteSpeciesQuery)
export class AutocompleteSpeciesHandler implements IQueryHandler<AutocompleteSpeciesQuery> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ filters: { search } }: AutocompleteSpeciesQuery) {
    if (!search) return [];

    return this.db
      .select({
        slug: species.slug,
        name: species.name,
        pokedexNumber: species.pokedexNumber,
        portraits: species.portraits,
      })
      .from(species)
      .where(ilike(species.name, `%${search}%`))
      .orderBy(asc(species.pokedexOrder))
      .limit(MAX_OPTIONS);
  }
}
