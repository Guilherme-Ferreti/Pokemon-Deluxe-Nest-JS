import z from 'zod';
import { PokemonType } from '../../../../common/types/pokemon-type.enum.js';
import { evolutionItemSchema } from '../../../../database/schemas/evolutions-items.schema.js';
import { moveSchema } from '../../../../database/schemas/moves.schema.js';
import { speciesEvolutionSchema } from '../../../../database/schemas/species-evolutions.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import { speciesSummarySchema } from './species-summary.schema.js';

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

const catchCountsSchema = z.object({ regular: z.number(), shiny: z.number() });

const baseMoveSchema = moveSchema.pick({
  id: true,
  name: true,
  type: true,
  category: true,
  power: true,
  accuracy: true,
  ailment: true,
  ailmentChance: true,
  flinchChance: true,
  isZMove: true,
  isDynamaxMove: true,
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
    traits: true,
    generation: true,
  })
  .extend({
    catchRatePercentage: z.number().nullable(),
    genderRatio: z.object({ male: z.number(), female: z.number() }).nullable(),
    damageTaken: z.record(z.enum(PokemonType), z.number()),
    previousSpecies: speciesSummarySchema.nullable(),
    nextSpecies: speciesSummarySchema.nullable(),
    catchStatistics: z.object({
      global: catchCountsSchema,
      currentUser: catchCountsSchema,
    }),
    previousEvolutions: z.array(
      evolutionSchema.extend({ from: evolutionSpeciesSchema }),
    ),
    evolutions: z.array(
      evolutionSchema.extend({ into: evolutionSpeciesSchema }),
    ),
    baseMoves: z.array(baseMoveSchema),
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
