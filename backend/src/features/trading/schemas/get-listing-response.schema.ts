import z from 'zod';
import { ListingStatus } from '../../../common/types/listing-status.enum.js';
import { OfferStatus } from '../../../common/types/offer-status.enum.js';
import { tradedItemSchema } from './traded-item.schema.js';
import { pokemonDetailsSchema } from './traded-pokemon.schema.js';

const playerSchema = z.object({ name: z.string() });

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
          offererName: user.name,
        })),
    ),
  })
  .transform(({ user, acceptedOffer, ...rest }) => ({
    ...rest,
    sellerName: user.name,
    tradedTo: acceptedOffer?.user.name ?? null,
  }));
