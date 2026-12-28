import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, gt } from 'drizzle-orm';
import { InventoryItemType } from '../../../common/types/inventory-item-type.enum.js';
import { inventoryItems } from '../../../database/schemas/inventory-items.schema.js';
import { specialItems } from '../../../database/schemas/special-items.schema.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database } from '../../../database/types.js';
import { XpShareNotOwnedException } from '../exceptions/xp-share-not-owned.exception.js';
import { XP_SHARE_SLUG } from '../special-item-slugs.js';

@Injectable()
export class InventorySetXpShareService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async setXpShare(userId: string, isEnabled: boolean) {
    await this.ensureXpShareIsOwned(userId);

    await this.db
      .update(users)
      .set({ isXpShareEnabled: isEnabled })
      .where(eq(users.id, userId));
  }

  private async ensureXpShareIsOwned(userId: string) {
    const [owned] = await this.db
      .select({ id: inventoryItems.id })
      .from(inventoryItems)
      .innerJoin(specialItems, eq(specialItems.id, inventoryItems.itemId))
      .where(
        and(
          eq(inventoryItems.userId, userId),
          eq(inventoryItems.itemType, InventoryItemType.SpecialItem),
          gt(inventoryItems.quantity, 0),
          eq(specialItems.slug, XP_SHARE_SLUG),
        ),
      );

    if (!owned) throw new XpShareNotOwnedException();
  }
}
