import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../../../config/game.config.js';
import { evolutionItems } from '../../../../database/schemas/evolutions-items.schema.js';
import { pokeballs } from '../../../../database/schemas/pokeballs.schema.js';
import type { Database } from '../../../../database/types.js';
import { EventsService } from '../../../../events/events.service.js';
import { MoneySpentEvent } from '../../../economy/events/money-spent.event.js';
import { MoneyService } from '../../../economy/services/money.service.js';
import { InventoryService } from '../../../inventory/services/inventory.service.js';
import { ItemNotForSaleException } from '../../exceptions/item-not-for-sale.exception.js';
import { TmNotForSaleTodayException } from '../../exceptions/tm-not-for-sale-today.exception.js';
import { tmPrice } from '../../mechanics/tm-price.js';
import type { BuyItemInput } from '../../schemas/inputs/buy-item-input.schema.js';
import { TmRotationService } from '../../services/tm-rotation.service.js';
import { BuyItemCommand } from './buy-item.command.js';

@CommandHandler(BuyItemCommand)
export class BuyItemHandler implements ICommandHandler<BuyItemCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly tmRotationService: TmRotationService,
    private readonly moneyService: MoneyService,
    private readonly inventoryService: InventoryService,
    private readonly eventsService: EventsService,
  ) {}

  async execute({
    userId,
    input: { itemType, itemId, quantity },
  }: BuyItemCommand) {
    const cost = (await this.getPrice(itemType, itemId)) * quantity;

    const money = await this.db.transaction(async (tx) => {
      const moneyLeft = await this.moneyService.spend(tx, userId, cost);

      await this.inventoryService.addItem(tx, {
        userId,
        itemType,
        itemId,
        quantity,
      });

      return moneyLeft;
    });

    await this.eventsService.emit(new MoneySpentEvent(userId, cost));

    return { money };
  }

  private getPrice(itemType: BuyItemInput['itemType'], itemId: string) {
    switch (itemType) {
      case InventoryItemType.Pokeball:
        return this.getItemPrice(pokeballs, itemId);
      case InventoryItemType.EvolutionItem:
        return this.getItemPrice(evolutionItems, itemId);
      case InventoryItemType.Tm:
        return this.getTmPrice(itemId);
    }
  }

  private async getItemPrice(
    table: typeof pokeballs | typeof evolutionItems,
    itemId: string,
  ) {
    const [item] = await this.db
      .select({ price: table.price })
      .from(table)
      .where(eq(table.id, itemId));

    if (!item?.price) throw new ItemNotForSaleException();

    return item.price;
  }

  private async getTmPrice(moveId: string) {
    const todaysTms = await this.tmRotationService.listTodaysTms();
    const tm = todaysTms.find(({ id }) => id === moveId);

    if (!tm) throw new TmNotForSaleTodayException();

    return tmPrice(tm, this.game.shop.tmPrices);
  }
}
