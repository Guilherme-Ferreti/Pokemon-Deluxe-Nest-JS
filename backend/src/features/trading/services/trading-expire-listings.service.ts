import { Injectable, Logger } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Cron, CronExpression } from '@nestjs/schedule';
import { and, eq, lte } from 'drizzle-orm';
import { ListingStatus } from '../../../common/types/listing-status.enum.js';
import { tradeListings } from '../../../database/schemas/trade-listings.schema.js';
import type { Database } from '../../../database/types.js';
import { MoneyService } from '../../economy/services/money.service.js';
import { TradingService } from './trading.service.js';

@Injectable()
export class TradingExpireListingsService {
  private readonly logger = new Logger(TradingExpireListingsService.name);

  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly tradingService: TradingService,
    private readonly moneyService: MoneyService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES, { waitForCompletion: true })
  async expireListings() {
    for (const { id } of await this.listExpired()) {
      try {
        await this.expireListing(id);
      } catch (error) {
        this.logger.error(`Listing ${id} could not be expired.`, error);
      }
    }
  }

  private listExpired() {
    return this.db
      .select({ id: tradeListings.id })
      .from(tradeListings)
      .where(
        and(
          eq(tradeListings.status, ListingStatus.Open),
          lte(tradeListings.expiresAt, new Date()),
        ),
      );
  }

  private async expireListing(listingId: string) {
    await this.db.transaction(async (tx) => {
      const listing = await this.tradingService.lockListing(tx, listingId);
      const { status, userId, pokemonId, fee } = listing;

      // Another instance of the app may have expired it meanwhile.
      if (status !== ListingStatus.Open) return;

      await this.tradingService.lockPlayers(tx, listing);

      await tx
        .update(tradeListings)
        .set({ status: ListingStatus.Expired })
        .where(eq(tradeListings.id, listingId));

      if (fee > 0) await this.moneyService.add(tx, userId, fee);

      await this.tradingService.releasePokemon(tx, pokemonId);
      await this.tradingService.declinePendingOffers(tx, listingId);
    });
  }
}
