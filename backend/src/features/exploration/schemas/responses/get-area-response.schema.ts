import z from 'zod';
import { Area } from '../../../../common/types/area.enum.js';
import { PokemonType } from '../../../../common/types/pokemon-type.enum.js';
import { encounterResponseSchema } from './encounter-response.schema.js';

export const getAreaResponseSchema = z.object({
  slug: z.enum(Area),
  types: z.array(z.enum(PokemonType)),
  isBattleOngoing: z.boolean(),
  encounter: encounterResponseSchema.nullable(),
});
