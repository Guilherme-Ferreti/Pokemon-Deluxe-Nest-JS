import z from 'zod';
import { paginated } from '../../../common/schemas/paginated.schema.js';
import { pokemonDetailsSchema } from './traded-pokemon.schema.js';

export const listListingsResponseSchema = paginated(
  z
    .object({
      id: z.string(),
      expiresAt: z.date(),
      pendingOfferCount: z.number(),
      user: z.object({ name: z.string() }),
      pokemon: pokemonDetailsSchema,
    })
    .transform(({ user, ...rest }) => ({ ...rest, sellerName: user.name })),
);
