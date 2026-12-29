import z from 'zod';
import { Area } from '../../../../common/types/area.enum.js';
import { PokemonType } from '../../../../common/types/pokemon-type.enum.js';

export const listAreasResponseSchema = z.object({
  areas: z.array(
    z.object({ slug: z.enum(Area), types: z.array(z.enum(PokemonType)) }),
  ),
  isBattleOngoing: z.boolean(),
});
