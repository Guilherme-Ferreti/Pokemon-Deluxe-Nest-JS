import { defineRelations } from 'drizzle-orm';
import { species } from './schemas/species.schema.js';
import { speciesEvolutions } from './schemas/species-evolutions.schema.js';
import { evolutionItems } from './schemas/evolutions-items.schema.js';

export const relations = defineRelations(
  { species, speciesEvolutions, evolutionItems },
  (r) => ({
    species: {
      evolutions: r.many.speciesEvolutions({
        from: r.species.id,
        to: r.speciesEvolutions.fromSpeciesId,
      }),
      previousEvolutions: r.many.speciesEvolutions({
        from: r.species.id,
        to: r.speciesEvolutions.intoSpeciesId,
      }),
    },
    speciesEvolutions: {
      from: r.one.species({
        from: r.speciesEvolutions.fromSpeciesId,
        to: r.species.id,
        optional: false,
      }),
      into: r.one.species({
        from: r.speciesEvolutions.intoSpeciesId,
        to: r.species.id,
        optional: false,
      }),
      evolutionItem: r.one.evolutionItems({
        from: r.speciesEvolutions.evolutionItemId,
        to: r.evolutionItems.id,
        optional: true,
      }),
    },
  }),
);
