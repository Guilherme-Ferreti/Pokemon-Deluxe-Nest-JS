import { Inject, NotFoundException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, eq, inArray } from 'drizzle-orm';
import { ListingStatus } from '../../../../common/types/listing-status.enum.js';
import { OfferStatus } from '../../../../common/types/offer-status.enum.js';
import gameConfig from '../../../../config/game.config.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { tradeListings } from '../../../../database/schemas/trade-listings.schema.js';
import { tradeOfferItems } from '../../../../database/schemas/trade-offer-items.schema.js';
import { tradeOfferPokemon } from '../../../../database/schemas/trade-offer-pokemon.schema.js';
import { tradeOffers } from '../../../../database/schemas/trade-offers.schema.js';
import { users } from '../../../../database/schemas/users.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { InventoryService } from '../../../inventory/services/inventory.service.js';
import { OffersReturnedEvent } from '../../events/offers-returned.event.js';
import { TradeCompletedEvent } from '../../events/trade-completed.event.js';
import { TradeBoxFullException } from '../../exceptions/trade-box-full.exception.js';
import { TradingService } from '../../services/trading.service.js';
import { AcceptOfferCommand } from './accept-offer.command.js';

interface Players {
  sellerId: string;
  offererId: string;
}

@CommandHandler(AcceptOfferCommand)
export class AcceptOfferHandler implements ICommandHandler<AcceptOfferCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly tradingService: TradingService,
    private readonly inventoryService: InventoryService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({ sellerId, offerId }: AcceptOfferCommand) {
    const { offererId, listingId, declinedIds } = await this.db.transaction(
      async (tx) => {
        const { listing, offer } = await this.tradingService.lockListingOfOffer(
          tx,
          offerId,
        );

        if (listing.userId !== sellerId) {
          throw new NotFoundException('Offer not found.');
        }

        this.tradingService.ensureListingIsOpen(listing);
        this.tradingService.ensureOfferIsPending(offer);

        const players = { sellerId, offererId: offer.userId };
        const offeredIds = await this.listOfferedPokemonIds(tx, offerId);

        await this.tradingService.lockPlayers(tx, listing);
        await this.ensureBoxesHaveRoom(tx, players, offeredIds.length);

        await this.givePokemon(tx, [listing.pokemonId], offer.userId);
        await this.givePokemon(tx, offeredIds, sellerId);
        await this.closeTrade(tx, listing.id, offerId);
        await this.giveItems(tx, offerId, sellerId);
        const declinedIds = await this.tradingService.declinePendingOffers(
          tx,
          listing.id,
        );

        return { offererId: offer.userId, listingId: listing.id, declinedIds };
      },
    );

    await this.eventsService.emit(
      new TradeCompletedEvent(sellerId, offererId, listingId),
      new OffersReturnedEvent(sellerId, declinedIds, listingId),
    );
  }

  private async listOfferedPokemonIds(tx: Transaction, offerId: string) {
    const offered = await tx
      .select({ id: tradeOfferPokemon.pokemonId })
      .from(tradeOfferPokemon)
      .where(eq(tradeOfferPokemon.offerId, offerId));

    return offered.map(({ id }) => id);
  }

  private async ensureBoxesHaveRoom(
    tx: Transaction,
    { sellerId, offererId }: Players,
    offeredCount: number,
  ) {
    const { maxBoxSize } = this.game.user;
    const countOwned = (userId: string) =>
      tx.$count(pokemon, eq(pokemon.userId, userId));

    if ((await countOwned(sellerId)) - 1 + offeredCount > maxBoxSize) {
      throw new TradeBoxFullException('Your');
    }

    if ((await countOwned(offererId)) + 1 - offeredCount > maxBoxSize) {
      const [offerer] = await tx
        .select({ username: users.username })
        .from(users)
        .where(eq(users.id, offererId));

      throw new TradeBoxFullException(`${offerer.username}'s`);
    }
  }

  private async givePokemon(
    tx: Transaction,
    pokemonIds: string[],
    userId: string,
  ) {
    if (pokemonIds.length === 0) return;

    await tx
      .update(pokemon)
      .set({ userId, isOnTradeHold: false })
      .where(inArray(pokemon.id, pokemonIds));
  }

  private async closeTrade(
    tx: Transaction,
    listingId: string,
    offerId: string,
  ) {
    await tx
      .update(tradeListings)
      .set({ status: ListingStatus.Traded, tradedAt: new Date() })
      .where(eq(tradeListings.id, listingId));

    await tx
      .update(tradeOffers)
      .set({ status: OfferStatus.Accepted })
      .where(eq(tradeOffers.id, offerId));
  }

  private async giveItems(tx: Transaction, offerId: string, userId: string) {
    const items = await tx
      .select({
        itemType: tradeOfferItems.itemType,
        itemId: tradeOfferItems.itemId,
        quantity: tradeOfferItems.quantity,
      })
      .from(tradeOfferItems)
      .where(eq(tradeOfferItems.offerId, offerId))
      .orderBy(asc(tradeOfferItems.itemId));

    for (const item of items) {
      await this.inventoryService.addItem(tx, { userId, ...item });
    }
  }
}
