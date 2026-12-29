import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, inArray } from 'drizzle-orm';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import { OfferStatus } from '../../../../common/types/offer-status.enum.js';
import { SpecialItemCategory } from '../../../../common/types/special-item-category.enum.js';
import { specialItems } from '../../../../database/schemas/special-items.schema.js';
import { tradeOfferItems } from '../../../../database/schemas/trade-offer-items.schema.js';
import { tradeOfferPokemon } from '../../../../database/schemas/trade-offer-pokemon.schema.js';
import { tradeOffers } from '../../../../database/schemas/trade-offers.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { InventoryService } from '../../../inventory/services/inventory.service.js';
import { OfferMadeEvent } from '../../events/offer-made.event.js';
import { ItemNotTradeableException } from '../../exceptions/item-not-tradeable.exception.js';
import { OfferAlreadyMadeException } from '../../exceptions/offer-already-made.exception.js';
import { OwnListingOfferException } from '../../exceptions/own-listing-offer.exception.js';
import type { MakeOfferInput } from '../../schemas/inputs/make-offer-input.schema.js';
import { TradingService } from '../../services/trading.service.js';
import { MakeOfferCommand } from './make-offer.command.js';

type OfferedItem = MakeOfferInput['items'][number];

@CommandHandler(MakeOfferCommand)
export class MakeOfferHandler implements ICommandHandler<MakeOfferCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly tradingService: TradingService,
    private readonly inventoryService: InventoryService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({
    userId,
    listingId,
    input: { pokemonIds, items },
  }: MakeOfferCommand) {
    const sellerId = await this.db.transaction(async (tx) => {
      const listing = await this.tradingService.lockListing(tx, listingId);

      if (listing.userId === userId) throw new OwnListingOfferException();

      this.tradingService.ensureListingIsOpen(listing);

      await this.ensureNoOfferIsPending(tx, userId, listingId);
      await this.ensureItemsAreTradeable(tx, items);
      await this.tradingService.putPokemonOnHold(tx, userId, pokemonIds);

      const [{ id: offerId }] = await tx
        .insert(tradeOffers)
        .values({ listingId, userId })
        .returning({ id: tradeOffers.id });

      if (pokemonIds.length > 0) {
        await tx
          .insert(tradeOfferPokemon)
          .values(pokemonIds.map((pokemonId) => ({ offerId, pokemonId })));
      }

      await this.setItemsAside(tx, userId, offerId, items);

      return listing.userId;
    });

    await this.eventsService.emit(
      new OfferMadeEvent(sellerId, userId, listingId),
    );
  }

  private async ensureNoOfferIsPending(
    tx: Transaction,
    userId: string,
    listingId: string,
  ) {
    const [pending] = await tx
      .select({ id: tradeOffers.id })
      .from(tradeOffers)
      .where(
        and(
          eq(tradeOffers.listingId, listingId),
          eq(tradeOffers.userId, userId),
          eq(tradeOffers.status, OfferStatus.Pending),
        ),
      );

    if (pending) throw new OfferAlreadyMadeException();
  }

  private async ensureItemsAreTradeable(tx: Transaction, items: OfferedItem[]) {
    const specialItemIds = items
      .filter(({ itemType }) => itemType === InventoryItemType.SpecialItem)
      .map(({ itemId }) => itemId);

    if (specialItemIds.length === 0) return;

    const [keyItem] = await tx
      .select({ id: specialItems.id })
      .from(specialItems)
      .where(
        and(
          inArray(specialItems.id, specialItemIds),
          eq(specialItems.category, SpecialItemCategory.KeyItem),
        ),
      );

    if (keyItem) throw new ItemNotTradeableException();
  }

  private async setItemsAside(
    tx: Transaction,
    userId: string,
    offerId: string,
    items: OfferedItem[],
  ) {
    if (items.length === 0) return;

    const inOrder = items.toSorted((a, b) => a.itemId.localeCompare(b.itemId));

    for (const item of inOrder) {
      await this.inventoryService.removeItem(tx, { userId, ...item });
    }

    await tx
      .insert(tradeOfferItems)
      .values(items.map((item) => ({ offerId, ...item })));
  }
}
