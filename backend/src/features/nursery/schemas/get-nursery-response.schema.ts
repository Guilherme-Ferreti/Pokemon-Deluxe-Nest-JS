import z from 'zod';
import { PokemonGender } from '../../../common/types/pokemon-gender.enum.js';
import { IncubatorStatus } from '../mechanics/incubator-status.js';

export const getNurseryResponseSchema = z.object({
  incubators: z.array(
    z.object({
      index: z.number(),
      status: z.enum(IncubatorStatus),
      startedAt: z.date().nullable(),
      readyToHatchAt: z.date().nullable(),
      pokemon: z
        .object({
          name: z.string(),
          frontSprite: z.string().nullable(),
          gender: z.enum(PokemonGender),
        })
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
