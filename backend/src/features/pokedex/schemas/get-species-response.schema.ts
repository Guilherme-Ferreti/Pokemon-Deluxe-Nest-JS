import z from 'zod';
import { evolutionItemSchema } from '../../../database/schemas/evolutions-items.schema.js';
import { speciesEvolutionSchema } from '../../../database/schemas/species-evolutions.schema.js';
import { speciesSchema } from '../../../database/schemas/species.schema.js';

const evolutionSpeciesSchema = speciesSchema
  .pick({ name: true, slug: true, portraits: true })
  .transform(({ portraits, ...rest }) => ({
    ...rest,
    portrait: portraits.regular,
  }));

const evolutionSchema = speciesEvolutionSchema
  .pick({ minLevel: true, gender: true })
  .extend({
    evolutionItem: evolutionItemSchema
      .pick({ name: true, sprite: true })
      .nullable(),
  });

export const getSpeciesResponseSchema = speciesSchema
  .pick({
    id: true,
    slug: true,
    name: true,
    types: true,
    pokedexNumber: true,
    genus: true,
    textEntry: true,
    sprites: true,
    portraits: true,
    isBaby: true,
    isLegendary: true,
    isMythical: true,
    isMega: true,
    isGmax: true,
    isUltraBeast: true,
    generation: true,
    catchRate: true,
    genderRate: true,
  })
  .extend({
    previousEvolutions: z.array(
      evolutionSchema.extend({ from: evolutionSpeciesSchema }),
    ),
    evolutions: z.array(
      evolutionSchema.extend({ into: evolutionSpeciesSchema }),
    ),
  })
  .transform(({ previousEvolutions, evolutions, ...rest }) => ({
    ...rest,
    evolutionChain: {
      previous: previousEvolutions.map(({ from, ...evolution }) => ({
        species: from,
        ...evolution,
      })),
      into: evolutions.map(({ into, ...evolution }) => ({
        species: into,
        ...evolution,
      })),
    },
  }));
