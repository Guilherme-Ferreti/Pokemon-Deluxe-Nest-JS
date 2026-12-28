import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { SpecialItemCategory } from '../../../common/types/special-item-category.enum.js';
import type { Database } from '../../../database/types.js';
import { ITEM_STACK } from '../queries/trade-queries.js';

interface ItemStack {
  tm: { tmCode: string | null } | null;
  pokeball: { name: string } | null;
  evolutionItem: { name: string } | null;
  specialItem: { name: string } | null;
}

@Injectable()
export class TradingListTradeableItemsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async listTradeableItems(userId: string) {
    const stacks = await this.db.query.inventoryItems.findMany({
      ...ITEM_STACK,
      with: {
        ...ITEM_STACK.with,
        specialItem: { columns: { name: true, sprite: true, category: true } },
      },
      where: { userId, quantity: { gt: 0 } },
    });

    return stacks
      .filter(
        ({ specialItem }) =>
          specialItem?.category !== SpecialItemCategory.KeyItem,
      )
      .toSorted((a, b) => this.sortKey(a).localeCompare(this.sortKey(b)));
  }

  /** TMs come first, by code, and then the other items by name. */
  private sortKey({ tm, pokeball, evolutionItem, specialItem }: ItemStack) {
    return tm
      ? `0 ${tm.tmCode}`
      : `1 ${(pokeball ?? evolutionItem ?? specialItem)?.name}`;
  }
}
