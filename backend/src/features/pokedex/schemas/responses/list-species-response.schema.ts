import z from 'zod';
import { paginated } from '../../../../common/schemas/paginated.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';

export const listSpeciesResponseSchema = paginated(
  speciesSchema
    .pick({
      id: true,
      slug: true,
      name: true,
      types: true,
      pokedexNumber: true,
      portraits: true,
      generation: true,
    })
    .extend({ regularInBox: z.boolean(), shinyInBox: z.boolean() })
    .transform(({ portraits, ...rest }) => ({
      ...rest,
      portrait: portraits.regular,
    })),
);
