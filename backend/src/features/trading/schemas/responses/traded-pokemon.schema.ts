import z from 'zod';
import { moveSchema } from '../../../../database/schemas/moves.schema.js';
import { pokemonSchema } from '../../../../database/schemas/pokemon.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayFrontSprite,
  displayName,
  displayPortrait,
} from '../../../pokemon/mechanics/appearance.js';
import { playerSchema } from './player.schema.js';

const pokemonMoveSchema = z.object({
  slot: z.number().nullable(),
  move: moveSchema.pick({
    id: true,
    name: true,
    type: true,
    power: true,
    isZMove: true,
    isDynamaxMove: true,
  }),
});

const byName = <T extends { name: string }>(a: T, b: T) =>
  a.name.localeCompare(b.name);

export const pokemonDetailsSchema = pokemonSchema
  .pick({ id: true, gender: true, isShiny: true, level: true, boost: true })
  .extend({
    species: speciesSchema.pick({
      name: true,
      types: true,
      sprites: true,
      portraits: true,
    }),
    stats: z.object({
      hp: z.number(),
      attack: z.number(),
      damageTaken: z.number(),
    }),
    pokeball: z.object({ name: z.string(), sprite: z.string().nullable() }),
    originalUser: playerSchema.nullable(),
    pokemonMoves: z.array(pokemonMoveSchema),
  })
  .transform(({ species, originalUser, pokemonMoves, ...rest }) => ({
    ...rest,
    name: displayName(species.name, rest.isShiny),
    frontSprite: displayFrontSprite(species.sprites, rest.gender, rest.isShiny),
    portrait: displayPortrait(species.portraits, rest.isShiny),
    types: species.types,
    originalTrainerUsername: originalUser?.username ?? null,
    activeMoves: pokemonMoves
      .filter(({ slot }) => slot !== null)
      .toSorted((a, b) => a.slot! - b.slot!)
      .map(({ move }) => move),
    knownMoves: pokemonMoves.map(({ move }) => move).toSorted(byName),
  }));

export const pokemonSummarySchema = pokemonSchema
  .pick({ isShiny: true, level: true, boost: true })
  .extend({ species: speciesSchema.pick({ name: true, portraits: true }) })
  .transform(({ isShiny, species, ...rest }) => ({
    ...rest,
    name: displayName(species.name, isShiny),
    portrait: displayPortrait(species.portraits, isShiny),
  }));
