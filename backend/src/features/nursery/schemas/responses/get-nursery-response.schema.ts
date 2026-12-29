import z from 'zod';
import { PokemonGender } from '../../../../common/types/pokemon-gender.enum.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayFrontSprite,
  displayName,
} from '../../../pokemon/mechanics/appearance.js';
import { IncubatorStatus } from '../../mechanics/incubator-status.js';

export const getNurseryResponseSchema = z.object({
  incubators: z.array(
    z.object({
      index: z.number(),
      status: z.enum(IncubatorStatus),
      startedAt: z.date().nullable(),
      readyToHatchAt: z.date().nullable(),
      pokemon: z
        .object({
          gender: z.enum(PokemonGender),
          isShiny: z.boolean(),
          species: speciesSchema.pick({ name: true, sprites: true }),
        })
        .transform(({ gender, isShiny, species }) => ({
          name: displayName(species.name, isShiny),
          frontSprite: displayFrontSprite(species.sprites, gender, isShiny),
          gender,
        }))
        .nullable(),
    }),
  ),
  nextIncubatorPrice: z.number(),
  pokeballs: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      sprite: z.string().nullable(),
      quantity: z.number(),
    }),
  ),
});
