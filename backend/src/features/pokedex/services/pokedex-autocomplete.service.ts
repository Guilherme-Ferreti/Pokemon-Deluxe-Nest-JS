import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, ilike } from 'drizzle-orm';
import { species } from '../../../database/schemas/species.schema.js';
import type { Database } from '../../../database/types.js';
import type { AutocompleteSpeciesQuery } from '../schemas/autocomplete-species-query.schema.js';

const MAX_OPTIONS = 5;

@Injectable()
export class PokedexAutocompleteService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async autocompleteSpecies({ search }: AutocompleteSpeciesQuery) {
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
