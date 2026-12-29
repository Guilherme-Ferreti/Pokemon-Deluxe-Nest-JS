import z from 'zod';
import { pokemonSchema } from '../../../../database/schemas/pokemon.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayName,
  displayPortrait,
} from '../../../pokemon/mechanics/appearance.js';

export const getPartyResponseSchema = z.object({
  members: z.array(
    pokemonSchema
      .pick({
        id: true,
        gender: true,
        isShiny: true,
        level: true,
        boost: true,
      })
      .extend({
        species: speciesSchema.pick({
          name: true,
          types: true,
          portraits: true,
        }),
      })
      .transform(({ isShiny, species, ...rest }) => ({
        ...rest,
        name: displayName(species.name, isShiny),
        portrait: displayPortrait(species.portraits, isShiny),
        types: species.types,
      })),
  ),
  maxSize: z.number(),
  isBattleOngoing: z.boolean(),
});
