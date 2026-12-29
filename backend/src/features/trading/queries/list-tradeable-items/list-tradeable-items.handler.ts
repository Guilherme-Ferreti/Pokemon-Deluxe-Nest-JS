import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { SpecialItemCategory } from '../../../../common/types/special-item-category.enum.js';
import type { Database } from '../../../../database/types.js';
import { ITEM_STACK } from '../../utils/trade-queries.js';
import { ListTradeableItemsQuery } from './list-tradeable-items.query.js';

interface ItemStack {
  tm: { tmCode: string | null } | null;
  pokeball: { name: string } | null;
  evolutionItem: { name: string } | null;
  specialItem: { name: string } | null;
}

@QueryHandler(ListTradeableItemsQuery)
export class ListTradeableItemsHandler implements IQueryHandler<ListTradeableItemsQuery> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ userId }: ListTradeableItemsQuery) {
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
