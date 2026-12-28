import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../database/types.js';
import { TradingService } from './trading.service.js';

@Injectable()
export class TradingWithdrawOfferService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly tradingService: TradingService,
  ) {}

  async withdrawOffer(userId: string, offerId: string) {
    await this.db.transaction(async (tx) => {
      const { offer } = await this.tradingService.lockListingOfOffer(
        tx,
        offerId,
      );

      if (offer.userId !== userId)
        throw new NotFoundException('Offer not found.');

      this.tradingService.ensureOfferIsPending(offer);

      await this.tradingService.withdrawOffer(tx, offerId);
    });
  }
}
