import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { days } from '@nestjs/throttler';
import gameConfig from '../../../../config/game.config.js';
import { tradeListings } from '../../../../database/schemas/trade-listings.schema.js';
import type { Database } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { MoneySpentEvent } from '../../../economy/events/money-spent.event.js';
import { MoneyService } from '../../../economy/services/money.service.js';
import { TradingService } from '../../services/trading.service.js';
import { CreateListingCommand } from './create-listing.command.js';

@CommandHandler(CreateListingCommand)
export class CreateListingHandler implements ICommandHandler<CreateListingCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly tradingService: TradingService,
    private readonly moneyService: MoneyService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({
    userId,
    input: { pokemonId, lookingFor },
  }: CreateListingCommand) {
    const { listingFee, listingDays } = this.game.trading;

    const listing = await this.db.transaction(async (tx) => {
      await this.tradingService.putPokemonOnHold(tx, userId, [pokemonId]);

      const money = await this.moneyService.spend(tx, userId, listingFee);

      const [{ id }] = await tx
        .insert(tradeListings)
        .values({
          userId,
          pokemonId,
          lookingFor,
          fee: listingFee,
          expiresAt: new Date(Date.now() + days(listingDays)),
        })
        .returning({ id: tradeListings.id });

      return { id, money };
    });

    await this.eventsService.emit(new MoneySpentEvent(userId, listingFee));

    return listing;
  }
}
