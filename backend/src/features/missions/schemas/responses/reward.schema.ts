import z from 'zod';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import { RewardItemPool } from '../../../../common/types/reward-item-pool.enum.js';
import { poolLabel, rewardItemLabel } from '../../mechanics/reward-label.js';

const fixedItemSchema = z
  .object({
    itemType: z.enum(InventoryItemType),
    name: z.string(),
    sprite: z.string().nullable(),
    quantity: z.number(),
  })
  .transform(({ sprite, quantity, ...item }) => ({
    label: rewardItemLabel(item, quantity),
    sprite,
  }));

const randomItemSchema = z
  .object({ randomPool: z.enum(RewardItemPool) })
  .transform(({ randomPool }) => ({
    label: poolLabel(randomPool),
    sprite: null,
  }));

export const rewardSchema = z.object({
  money: z.number(),
  items: z.array(z.union([fixedItemSchema, randomItemSchema])),
});
