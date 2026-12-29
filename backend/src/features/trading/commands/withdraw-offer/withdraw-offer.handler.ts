import { NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../../../../database/types.js';
import { TradingService } from '../../services/trading.service.js';
import { WithdrawOfferCommand } from './withdraw-offer.command.js';

@CommandHandler(WithdrawOfferCommand)
export class WithdrawOfferHandler implements ICommandHandler<WithdrawOfferCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly tradingService: TradingService,
  ) {}

  async execute({ userId, offerId }: WithdrawOfferCommand) {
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
