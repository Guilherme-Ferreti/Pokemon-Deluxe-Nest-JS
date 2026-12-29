import z from 'zod';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import { displayName } from '../../../pokemon/mechanics/appearance.js';

export const catchPokemonResponseSchema = z
  .object({ isShiny: z.boolean(), species: speciesSchema.pick({ name: true }) })
  .transform(({ isShiny, species }) => ({
    name: displayName(species.name, isShiny),
  }));
