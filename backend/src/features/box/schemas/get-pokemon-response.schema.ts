import z from 'zod';
import { PokemonGender } from '../../../common/types/pokemon-gender.enum.js';
import { moveSchema } from '../../../database/schemas/moves.schema.js';
import { pokemonSchema } from '../../../database/schemas/pokemon.schema.js';
import { speciesSchema } from '../../../database/schemas/species.schema.js';

const statSchema = z.object({
  value: z.number(),
  base: z.number(),
  boostMultiplier: z.number(),
  shinyMultiplier: z.number().nullable(),
});

const pokemonMoveSchema = moveSchema.pick({
  id: true,
  name: true,
  type: true,
  power: true,
  isZMove: true,
  isDynamaxMove: true,
});

export const getPokemonResponseSchema = pokemonSchema
  .pick({
    id: true,
    gender: true,
    isShiny: true,
    level: true,
    boost: true,
    caughtAt: true,
    isLocked: true,
    isOnTradeHold: true,
    inParty: true,
  })
  .extend({
    name: z.string(),
    frontSprite: z.string().nullable(),
    portrait: z.string().nullable(),
    experience: z
      .object({ current: z.number(), needed: z.number() })
      .nullable(),
    species: speciesSchema.pick({ slug: true, types: true }),
    pokeball: z.object({ name: z.string(), sprite: z.string().nullable() }),
    stats: z.object({
      hp: statSchema,
      attack: statSchema,
      damageTaken: statSchema,
    }),
    knownMoves: z.array(
      pokemonMoveSchema.extend({
        slot: z.number().nullable(),
        hasStab: z.boolean(),
      }),
    ),
    maxActiveMoves: z.number(),
    evolutionOptions: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        portrait: z.string().nullable(),
        minLevel: z.number().nullable(),
        gender: z.enum(PokemonGender).nullable(),
        evolutionItem: z
          .object({ name: z.string(), sprite: z.string().nullable() })
          .nullable(),
        isAllowed: z.boolean(),
      }),
    ),
    tms: z.array(
      pokemonMoveSchema.extend({
        tmName: z.string(),
        quantity: z.number(),
        isKnown: z.boolean(),
        isLevelTooLow: z.boolean(),
      }),
    ),
    boostStones: z.object({
      quantity: z.number(),
      failureChance: z.number().nullable(),
      maxBoost: z.number(),
    }),
  });
