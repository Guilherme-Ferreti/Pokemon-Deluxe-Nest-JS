import z from 'zod';
import { tradedItemSchema } from './traded-item.schema.js';
import { pokemonSummarySchema } from './traded-pokemon.schema.js';

const playerSchema = z.object({ name: z.string() });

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
    sellerName: user.name,
    buyerName: acceptedOffer.user.name,
    offered: { pokemon: acceptedOffer.pokemon, items: acceptedOffer.items },
  }));
