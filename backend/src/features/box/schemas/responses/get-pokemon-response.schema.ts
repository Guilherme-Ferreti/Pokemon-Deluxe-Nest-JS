import z from 'zod';
import { PokemonGender } from '../../../../common/types/pokemon-gender.enum.js';
import { moveSchema } from '../../../../database/schemas/moves.schema.js';
import { pokemonSchema } from '../../../../database/schemas/pokemon.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayFrontSprite,
  displayName,
  displayPortrait,
} from '../../../pokemon/mechanics/appearance.js';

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
    experience: z
      .object({ current: z.number(), needed: z.number() })
      .nullable(),
    isLastInParty: z.boolean(),
    isInTowerRun: z.boolean(),
    openListing: z.object({ id: z.string() }).nullable(),
    species: speciesSchema.pick({
      slug: true,
      name: true,
      types: true,
      sprites: true,
      portraits: true,
    }),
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
        into: speciesSchema.pick({ name: true, portraits: true }),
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
  })
  .transform(({ species, evolutionOptions, openListing, ...rest }) => ({
    ...rest,
    name: displayName(species.name, rest.isShiny),
    frontSprite: displayFrontSprite(species.sprites, rest.gender, rest.isShiny),
    portrait: displayPortrait(species.portraits, rest.isShiny),
    species: { slug: species.slug, types: species.types },
    openListingId: openListing?.id ?? null,
    evolutionOptions: evolutionOptions.map(({ into, ...option }) => ({
      ...option,
      name: displayName(into.name, rest.isShiny),
      portrait: displayPortrait(into.portraits, rest.isShiny),
    })),
  }));
