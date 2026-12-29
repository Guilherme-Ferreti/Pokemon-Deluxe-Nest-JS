import z from 'zod';
import { playerSchema } from './player.schema.js';
import { tradedItemSchema } from './traded-item.schema.js';
import { pokemonSummarySchema } from './traded-pokemon.schema.js';

export const recentTradeSchema = z
  .object({
    id: z.string(),
    tradedAt: z.date(),
    user: playerSchema,
    pokemon: pokemonSummarySchema,
    acceptedOffer: z.object({
      user: playerSchema,
      pokemon: z.array(pokemonSummarySchema),
      items: z.array(tradedItemSchema),
    }),
  })
  .transform(({ user, acceptedOffer, ...rest }) => ({
    ...rest,
    sellerId: user.id,
    sellerName: user.name,
    buyerId: acceptedOffer.user.id,
    buyerName: acceptedOffer.user.name,
    offered: { pokemon: acceptedOffer.pokemon, items: acceptedOffer.items },
  }));
