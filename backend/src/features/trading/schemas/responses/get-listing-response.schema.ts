import z from 'zod';
import { ListingStatus } from '../../../../common/types/listing-status.enum.js';
import { OfferStatus } from '../../../../common/types/offer-status.enum.js';
import { playerSchema } from './player.schema.js';
import { tradedItemSchema } from './traded-item.schema.js';
import { pokemonDetailsSchema } from './traded-pokemon.schema.js';

export const getListingResponseSchema = z
  .object({
    id: z.string(),
    status: z.enum(ListingStatus),
    lookingFor: z.string().nullable(),
    fee: z.number(),
    expiresAt: z.date(),
    tradedAt: z.date().nullable(),
    user: playerSchema,
    acceptedOffer: z.object({ user: playerSchema }).nullable(),
    pokemon: pokemonDetailsSchema,
    isSeller: z.boolean(),
    canMakeOffer: z.boolean(),
    pendingOfferCount: z.number(),
    offers: z.array(
      z
        .object({
          id: z.string(),
          status: z.enum(OfferStatus),
          createdAt: z.date(),
          isOwn: z.boolean(),
          user: playerSchema,
          pokemon: z.array(pokemonDetailsSchema),
          items: z.array(tradedItemSchema),
        })
        .transform(({ user, ...rest }) => ({
          ...rest,
          offererUsername: user.username,
        })),
    ),
  })
  .transform(({ user, acceptedOffer, ...rest }) => ({
    ...rest,
    sellerUsername: user.username,
    tradedTo: acceptedOffer?.user.username ?? null,
  }));
