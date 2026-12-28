import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, eq, isNotNull } from 'drizzle-orm';
import { InventoryItemType } from '../../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../../config/game.config.js';
import { evolutionItems } from '../../../database/schemas/evolutions-items.schema.js';
import { inventoryItems } from '../../../database/schemas/inventory-items.schema.js';
import { pokeballs } from '../../../database/schemas/pokeballs.schema.js';
import type { Database } from '../../../database/types.js';
import { toTmItem } from '../../inventory/mechanics/tm.js';
import { tmPrice } from '../mechanics/tm-price.js';
import { TmRotationService } from './tm-rotation.service.js';

@Injectable()
export class ShopGetService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly tmRotationService: TmRotationService,
  ) {}

  async getShop(userId: string) {
    const owned = await this.getOwnedQuantities(userId);

    const toShopItems = <T extends { id: string }>(
      itemType: InventoryItemType,
      items: T[],
    ) =>
      items.map((item) => ({
        ...item,
        itemType,
        ownedQuantity: owned.get(item.id) ?? 0,
      }));

    return {
      pokeballs: toShopItems(
        InventoryItemType.Pokeball,
        await this.listItemsForSale(pokeballs),
      ),
      evolutionItems: toShopItems(
        InventoryItemType.EvolutionItem,
        await this.listItemsForSale(evolutionItems),
      ),
      tms: toShopItems(InventoryItemType.Tm, await this.listTms()),
      maxStack: this.game.inventory.maxStack,
      confirmPurchaseOver: this.game.shop.confirmPurchaseOver,
    };
  }

  private async getOwnedQuantities(userId: string) {
    const items = await this.db
      .select({
        itemId: inventoryItems.itemId,
        quantity: inventoryItems.quantity,
      })
      .from(inventoryItems)
      .where(eq(inventoryItems.userId, userId));

    return new Map(items.map(({ itemId, quantity }) => [itemId, quantity]));
  }

  private listItemsForSale(table: typeof pokeballs | typeof evolutionItems) {
    return this.db
      .select({
        id: table.id,
        slug: table.slug,
        name: table.name,
        sprite: table.sprite,
        description: table.description,
        price: table.price,
      })
      .from(table)
      .where(isNotNull(table.price))
      .orderBy(asc(table.price), asc(table.name));
  }

  private async listTms() {
    const tms = await this.tmRotationService.listTodaysTms();

    return tms.map((move) => ({
      ...toTmItem(move),
      id: move.id,
      type: move.type,
      power: move.power,
      price: tmPrice(move, this.game.shop.tmPrices),
    }));
  }
}
