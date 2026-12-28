import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { and, eq, gte, sql } from 'drizzle-orm';
import type { InventoryItemType } from '../../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../../config/game.config.js';
import { inventoryItems } from '../../../database/schemas/inventory-items.schema.js';
import type { Transaction } from '../../../database/types.js';
import { InsufficientInventoryException } from '../exceptions/insufficient-inventory.exception.js';
import { InventoryStackFullException } from '../exceptions/inventory-stack-full.exception.js';

export interface InventoryItemInput {
  userId: string;
  itemType: InventoryItemType;
  itemId: string;
  quantity: number;
}

@Injectable()
export class InventoryService {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async addItem(tx: Transaction, input: InventoryItemInput) {
    const { maxStack } = this.game.inventory;

    this.ensureQuantityIsPositive(input.quantity);
    this.ensureQuantityFitsInAStack(input.quantity);

    const total = sql`${inventoryItems.quantity} + ${input.quantity}`;

    const added = await tx
      .insert(inventoryItems)
      .values({
        userId: input.userId,
        itemType: input.itemType,
        itemId: input.itemId,
        quantity: input.quantity,
      })
      .onConflictDoUpdate({
        target: [
          inventoryItems.userId,
          inventoryItems.itemType,
          inventoryItems.itemId,
        ],
        set: { quantity: total },
        setWhere: sql`${total} <= ${maxStack}`,
      })
      .returning({ id: inventoryItems.id });

    if (added.length === 0) throw new InventoryStackFullException(maxStack);
  }

  async addItemThatFits(tx: Transaction, input: InventoryItemInput) {
    this.ensureQuantityIsPositive(input.quantity);

    const { maxStack } = this.game.inventory;

    await tx
      .insert(inventoryItems)
      .values({ ...input, quantity: Math.min(input.quantity, maxStack) })
      .onConflictDoUpdate({
        target: [
          inventoryItems.userId,
          inventoryItems.itemType,
          inventoryItems.itemId,
        ],
        set: {
          quantity: sql`least(${inventoryItems.quantity} + ${input.quantity}, ${maxStack})`,
        },
      });
  }

  async removeItem(tx: Transaction, input: InventoryItemInput) {
    this.ensureQuantityIsPositive(input.quantity);

    const removed = await tx
      .update(inventoryItems)
      .set({ quantity: sql`${inventoryItems.quantity} - ${input.quantity}` })
      .where(
        and(
          eq(inventoryItems.userId, input.userId),
          eq(inventoryItems.itemType, input.itemType),
          eq(inventoryItems.itemId, input.itemId),
          gte(inventoryItems.quantity, input.quantity),
        ),
      )
      .returning({ id: inventoryItems.id });

    if (removed.length === 0) throw new InsufficientInventoryException();
  }

  private ensureQuantityIsPositive(quantity: number) {
    if (quantity < 1) {
      throw new RangeError('Quantity must be at least 1.');
    }
  }

  private ensureQuantityFitsInAStack(quantity: number) {
    const maxStack = this.game.inventory.maxStack;

    if (quantity > maxStack) {
      throw new InventoryStackFullException(maxStack);
    }
  }
}
