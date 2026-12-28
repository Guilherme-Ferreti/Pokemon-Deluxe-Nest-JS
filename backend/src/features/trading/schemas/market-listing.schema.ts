import z from 'zod';
import { playerSchema } from './player.schema.js';
import { pokemonDetailsSchema } from './traded-pokemon.schema.js';

export const marketListingSchema = z
  .object({
    id: z.string(),
    expiresAt: z.date(),
    pendingOfferCount: z.number(),
    user: playerSchema,
    pokemon: pokemonDetailsSchema,
  })
  .transform(({ user, ...rest }) => ({
    ...rest,
    sellerId: user.id,
    sellerName: user.name,
  }));
