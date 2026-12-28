import type { InventoryItemType } from './inventory-item-type.enum.js';
import type { RewardItemPool } from './reward-item-pool.enum.js';

export interface FixedRewardItem {
  itemType: InventoryItemType;
  slug: string;
  quantity: number;
}

/** The item is picked when the reward is claimed. */
export interface RandomRewardItem {
  randomPool: RewardItemPool;
  quantity: number;
}

export interface MissionReward {
  money: number;
  items: (FixedRewardItem | RandomRewardItem)[];
}
