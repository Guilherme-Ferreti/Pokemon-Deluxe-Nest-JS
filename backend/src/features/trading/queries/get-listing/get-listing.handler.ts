import { Inject, NotFoundException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { ListingStatus } from '../../../../common/types/listing-status.enum.js';
import { OfferStatus } from '../../../../common/types/offer-status.enum.js';
import gameConfig from '../../../../config/game.config.js';
import type { Database } from '../../../../database/types.js';
import {
  countPendingOffers,
  ITEM_STACK,
  PLAYER_COLUMNS,
  POKEMON_DETAILS,
  withStats,
} from '../../utils/trade-queries.js';
import { GetListingQuery } from './get-listing.query.js';

@QueryHandler(GetListingQuery)
export class GetListingHandler implements IQueryHandler<GetListingQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async execute({ viewerId, listingId }: GetListingQuery) {
    const listing = await this.findListing(listingId);

    if (!listing) throw new NotFoundException('Listing not found.');

    const isSeller = listing.userId === viewerId;
    const offers = await this.listVisibleOffers(
      listingId,
      listing.status,
      isSeller ? undefined : viewerId,
    );
    const isOpen =
      listing.status === ListingStatus.Open && listing.expiresAt > new Date();

    return {
      ...listing,
      pokemon: withStats(listing.pokemon, this.game.pokemon),
      isSeller,
      canMakeOffer:
        isOpen &&
        !isSeller &&
        !offers.some(({ userId }) => userId === viewerId),
      offers: offers.map((offer) => ({
        ...offer,
        isOwn: offer.userId === viewerId,
        pokemon: offer.pokemon.map((offered) =>
          withStats(offered, this.game.pokemon),
        ),
      })),
    };
  }

  private findListing(id: string) {
    return this.db.query.tradeListings.findFirst({
      columns: {
        id: true,
        userId: true,
        status: true,
        lookingFor: true,
        fee: true,
        expiresAt: true,
        tradedAt: true,
      },
      with: {
        user: { columns: PLAYER_COLUMNS },
        pokemon: POKEMON_DETAILS,
        acceptedOffer: {
          columns: { id: true },
          with: { user: { columns: PLAYER_COLUMNS } },
        },
      },
      extras: { pendingOfferCount: (table) => countPendingOffers(table.id) },
      where: { id },
    });
  }

  /** Pending offers are only seen by the seller and by who made them. */
  private listVisibleOffers(
    listingId: string,
    listingStatus: ListingStatus,
    offererId?: string,
  ) {
    return this.db.query.tradeOffers.findMany({
      columns: { id: true, userId: true, status: true, createdAt: true },
      with: {
        user: { columns: PLAYER_COLUMNS },
        pokemon: POKEMON_DETAILS,
        items: ITEM_STACK,
      },
      where:
        listingStatus === ListingStatus.Traded
          ? { listingId, status: OfferStatus.Accepted }
          : {
              listingId,
              status: OfferStatus.Pending,
              ...(offererId && { userId: offererId }),
            },
      orderBy: { createdAt: 'desc', id: 'asc' },
    });
  }
}
