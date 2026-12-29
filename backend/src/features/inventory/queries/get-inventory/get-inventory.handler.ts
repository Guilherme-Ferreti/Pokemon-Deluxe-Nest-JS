import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { SpecialItemCategory } from '../../../../common/types/special-item-category.enum.js';
import type { Database } from '../../../../database/types.js';
import { toTmItem } from '../../mechanics/tm.js';
import { GetInventoryQuery } from './get-inventory.query.js';

type OwnedStack = Awaited<
  ReturnType<GetInventoryHandler['listOwnedStacks']>
>[number];

type Item = {
  slug: string;
  name: string;
  sprite: string | null;
  description: string;
};

const ITEM_COLUMNS = {
  slug: true,
  name: true,
  sprite: true,
  description: true,
} as const;

@QueryHandler(GetInventoryQuery)
export class GetInventoryHandler implements IQueryHandler<GetInventoryQuery> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ user }: GetInventoryQuery) {
    const stacks = await this.listOwnedStacks(user.id);

    return {
      pokeballs: this.listItems(stacks, ({ pokeball }) => pokeball),
      evolutionItems: this.listItems(
        stacks,
        ({ evolutionItem }) => evolutionItem,
      ),
      tms: this.listItems(stacks, ({ tm }) => tm && toTmItem(tm)),
      boostStones: this.listSpecialItems(
        stacks,
        SpecialItemCategory.BoostStone,
      ),
      keyItems: this.listSpecialItems(stacks, SpecialItemCategory.KeyItem),
      isXpShareEnabled: user.isXpShareEnabled,
    };
  }

  private listOwnedStacks(userId: string) {
    return this.db.query.inventoryItems.findMany({
      where: { userId, quantity: { gt: 0 } },
      columns: { id: true, quantity: true },
      with: {
        pokeball: { columns: ITEM_COLUMNS },
        evolutionItem: { columns: ITEM_COLUMNS },
        tm: {
          columns: {
            slug: true,
            name: true,
            type: true,
            power: true,
            tmCode: true,
          },
        },
        specialItem: { columns: { ...ITEM_COLUMNS, category: true } },
      },
    });
  }

  private listSpecialItems(
    stacks: OwnedStack[],
    category: SpecialItemCategory,
  ) {
    return this.listItems(stacks, ({ specialItem }) =>
      specialItem?.category === category ? specialItem : null,
    );
  }

  private listItems(
    stacks: OwnedStack[],
    getItem: (stack: OwnedStack) => Item | null,
  ) {
    return stacks
      .flatMap((stack) => {
        const item = getItem(stack);

        return item
          ? [{ ...item, id: stack.id, quantity: stack.quantity }]
          : [];
      })
      .toSorted((a, b) => a.name.localeCompare(b.name));
  }
}
