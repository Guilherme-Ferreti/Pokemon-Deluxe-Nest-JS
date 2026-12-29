import { Inject } from '@nestjs/common';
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
  POKEMON_SUMMARY,
} from '../../utils/trade-queries.js';
import { GetMyTradesQuery } from './get-my-trades.query.js';

@QueryHandler(GetMyTradesQuery)
export class GetMyTradesHandler implements IQueryHandler<GetMyTradesQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async execute({ userId }: GetMyTradesQuery) {
    const [listings, offers, history] = await Promise.all([
      this.listOpenListings(userId),
      this.listPendingOffers(userId),
      this.listHistory(userId),
    ]);

    return { listings, offers, history };
  }

  private listOpenListings(userId: string) {
    return this.db.query.tradeListings.findMany({
      columns: { id: true, expiresAt: true },
      with: { pokemon: POKEMON_SUMMARY },
      extras: { pendingOfferCount: ({ id }) => countPendingOffers(id) },
      where: { userId, status: ListingStatus.Open },
      orderBy: { createdAt: 'desc', id: 'asc' },
    });
  }

  private listPendingOffers(userId: string) {
    return this.db.query.tradeOffers.findMany({
      columns: { id: true, listingId: true },
      with: {
        listing: {
          columns: { id: true },
          with: {
            user: { columns: { username: true } },
            pokemon: POKEMON_SUMMARY,
          },
        },
        pokemon: POKEMON_SUMMARY,
        items: ITEM_STACK,
      },
      where: { userId, status: OfferStatus.Pending },
      orderBy: { createdAt: 'desc', id: 'asc' },
    });
  }

  private async listHistory(userId: string) {
    const { historySize } = this.game.trading;
    const [listings, offers] = await Promise.all([
      this.listFinishedListings(userId),
      this.listFinishedOffers(userId),
    ]);

    return [
      ...listings.map((listing) => ({
        ...listing,
        kind: 'listing' as const,
        happenedAt: listing.updatedAt ?? listing.createdAt,
      })),
      ...offers.map((offer) => ({
        ...offer,
        kind: 'offer' as const,
        happenedAt: offer.updatedAt ?? offer.createdAt,
      })),
    ]
      .toSorted((a, b) => b.happenedAt.getTime() - a.happenedAt.getTime())
      .slice(0, historySize);
  }

  private listFinishedListings(userId: string) {
    return this.db.query.tradeListings.findMany({
      columns: {
        id: true,
        status: true,
        fee: true,
        createdAt: true,
        updatedAt: true,
      },
      with: {
        pokemon: POKEMON_SUMMARY,
        acceptedOffer: {
          columns: { id: true },
          with: {
            user: { columns: { username: true } },
            pokemon: POKEMON_SUMMARY,
            items: ITEM_STACK,
          },
        },
      },
      where: { userId, status: { ne: ListingStatus.Open } },
      orderBy: { updatedAt: 'desc' },
      limit: this.game.trading.historySize,
    });
  }

  private listFinishedOffers(userId: string) {
    return this.db.query.tradeOffers.findMany({
      columns: { id: true, status: true, createdAt: true, updatedAt: true },
      with: {
        listing: {
          columns: { status: true },
          with: {
            user: { columns: { username: true } },
            pokemon: POKEMON_SUMMARY,
          },
        },
        pokemon: POKEMON_SUMMARY,
        items: ITEM_STACK,
      },
      where: { userId, status: { ne: OfferStatus.Pending } },
      orderBy: { updatedAt: 'desc' },
      limit: this.game.trading.historySize,
    });
  }
}
