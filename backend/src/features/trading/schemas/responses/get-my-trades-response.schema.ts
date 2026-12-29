import z from 'zod';
import { ListingStatus } from '../../../../common/types/listing-status.enum.js';
import { OfferStatus } from '../../../../common/types/offer-status.enum.js';
import { playerSchema } from './player.schema.js';
import { tradedItemSchema } from './traded-item.schema.js';
import { pokemonSummarySchema } from './traded-pokemon.schema.js';

const offerContentsSchema = z.object({
  pokemon: z.array(pokemonSummarySchema),
  items: z.array(tradedItemSchema),
});

const finishedListingSchema = z
  .object({
    kind: z.literal('listing'),
    id: z.string(),
    status: z.enum(ListingStatus),
    fee: z.number(),
    happenedAt: z.date(),
    pokemon: pokemonSummarySchema,
    acceptedOffer: offerContentsSchema
      .extend({ user: playerSchema })
      .nullable(),
  })
  .transform(({ acceptedOffer, ...rest }) => ({
    ...rest,
    tradedTo: acceptedOffer?.user.username ?? null,
    offered: acceptedOffer && {
      pokemon: acceptedOffer.pokemon,
      items: acceptedOffer.items,
    },
  }));

const finishedOfferSchema = offerContentsSchema
  .extend({
    kind: z.literal('offer'),
    id: z.string(),
    status: z.enum(OfferStatus),
    happenedAt: z.date(),
    listing: z.object({
      status: z.enum(ListingStatus),
      user: playerSchema,
      pokemon: pokemonSummarySchema,
    }),
  })
  .transform(({ listing, pokemon, items, ...rest }) => ({
    ...rest,
    listingStatus: listing.status,
    sellerUsername: listing.user.username,
    pokemon: listing.pokemon,
    offered: { pokemon, items },
  }));

export const getMyTradesResponseSchema = z.object({
  listings: z.array(
    z.object({
      id: z.string(),
      expiresAt: z.date(),
      pendingOfferCount: z.number(),
      pokemon: pokemonSummarySchema,
    }),
  ),
  offers: z.array(
    offerContentsSchema
      .extend({
        id: z.string(),
        listingId: z.string(),
        listing: z.object({
          user: playerSchema,
          pokemon: pokemonSummarySchema,
        }),
      })
      .transform(({ listing, pokemon, items, ...rest }) => ({
        ...rest,
        sellerUsername: listing.user.username,
        pokemon: listing.pokemon,
        offered: { pokemon, items },
      })),
  ),
  history: z.array(z.union([finishedListingSchema, finishedOfferSchema])),
});
