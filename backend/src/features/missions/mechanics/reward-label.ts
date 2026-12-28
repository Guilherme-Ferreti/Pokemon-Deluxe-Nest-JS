import { InventoryItemType } from '../../../common/types/inventory-item-type.enum.js';
import { RewardItemPool } from '../../../common/types/reward-item-pool.enum.js';

const POOL_LABELS: Record<RewardItemPool, string> = {
  [RewardItemPool.NormalTm]: 'a random TM',
  [RewardItemPool.MegaStone]: 'a random Mega Stone',
  [RewardItemPool.ZMoveTm]: 'a random Z-Move TM',
  [RewardItemPool.DynamaxTm]: 'a random Dynamax TM',
};

export const poolLabel = (pool: RewardItemPool) => POOL_LABELS[pool];

export function rewardItemLabel(
  { itemType, name }: { itemType: InventoryItemType; name: string },
  quantity: number,
) {
  const isPlural = quantity > 1 && itemType !== InventoryItemType.Tm;

  return `${quantity} ${name}${isPlural ? 's' : ''}`;
}
