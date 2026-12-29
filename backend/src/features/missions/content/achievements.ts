import { InventoryItemType } from '../../../common/types/inventory-item-type.enum.js';
import { MissionGoal } from '../../../common/types/mission-goal.enum.js';
import type { MissionReward } from '../../../common/types/mission-reward.js';
import { RewardItemPool } from '../../../common/types/reward-item-pool.enum.js';
import {
  BOOST_STONE_SLUG,
  XP_SHARE_SLUG,
} from '../../inventory/utils/special-item-slugs.js';

export enum AchievementCategory {
  Catching = 'catching',
  Battling = 'battling',
  Collection = 'collection',
}

export interface Achievement {
  slug: string;
  name: string;
  category: AchievementCategory;
  goal: MissionGoal;
  target: number;
  reward: MissionReward;
}

const { Pokeball, SpecialItem } = InventoryItemType;

const MASTER_BALL = { itemType: Pokeball, slug: 'master-ball', quantity: 1 };

const boostStones = (quantity: number) => ({
  itemType: SpecialItem,
  slug: BOOST_STONE_SLUG,
  quantity,
});

/** A new one is given to every player; the slug of one in use can't change. */
export const ACHIEVEMENTS: Achievement[] = [
  {
    slug: 'catch-10-pokemon',
    name: 'Catch 10 Pokémon',
    category: AchievementCategory.Catching,
    goal: MissionGoal.CatchPokemon,
    target: 10,
    reward: { money: 5000, items: [] },
  },
  {
    slug: 'catch-100-pokemon',
    name: 'Catch 100 Pokémon',
    category: AchievementCategory.Catching,
    goal: MissionGoal.CatchPokemon,
    target: 100,
    reward: { money: 0, items: [boostStones(10)] },
  },
  {
    slug: 'catch-1000-pokemon',
    name: 'Catch 1,000 Pokémon',
    category: AchievementCategory.Catching,
    goal: MissionGoal.CatchPokemon,
    target: 1000,
    reward: { money: 0, items: [MASTER_BALL] },
  },
  {
    slug: 'catch-a-shiny',
    name: 'Catch a shiny Pokémon',
    category: AchievementCategory.Catching,
    goal: MissionGoal.CatchShiny,
    target: 1,
    reward: {
      money: 0,
      items: [
        boostStones(5),
        { itemType: Pokeball, slug: 'cherish-ball', quantity: 1 },
      ],
    },
  },
  {
    slug: 'catch-a-legendary',
    name: 'Catch a legendary or mythical Pokémon',
    category: AchievementCategory.Catching,
    goal: MissionGoal.CatchLegendary,
    target: 1,
    reward: { money: 0, items: [boostStones(10)] },
  },
  {
    slug: 'win-10-battles',
    name: 'Win 10 battles',
    category: AchievementCategory.Battling,
    goal: MissionGoal.WinBattles,
    target: 10,
    reward: {
      money: 0,
      items: [{ itemType: SpecialItem, slug: XP_SHARE_SLUG, quantity: 1 }],
    },
  },
  {
    slug: 'win-100-battles',
    name: 'Win 100 battles',
    category: AchievementCategory.Battling,
    goal: MissionGoal.WinBattles,
    target: 100,
    reward: { money: 0, items: [boostStones(10)] },
  },
  {
    slug: 'beat-a-gym',
    name: 'Beat a gym',
    category: AchievementCategory.Battling,
    goal: MissionGoal.BeatGym,
    target: 1,
    reward: { money: 10000, items: [] },
  },
  {
    slug: 'earn-all-badges-of-a-region',
    name: 'Earn all 8 badges of a region',
    category: AchievementCategory.Battling,
    goal: MissionGoal.EarnRegionBadges,
    target: 8,
    reward: {
      money: 0,
      items: [{ randomPool: RewardItemPool.MegaStone, quantity: 1 }],
    },
  },
  {
    slug: 'beat-all-gyms',
    name: 'Beat all gyms',
    category: AchievementCategory.Battling,
    goal: MissionGoal.BeatGym,
    target: 72,
    reward: { money: 0, items: [MASTER_BALL] },
  },
  {
    slug: 'become-champion',
    name: 'Become Champion of a region',
    category: AchievementCategory.Battling,
    goal: MissionGoal.BecomeChampion,
    target: 1,
    reward: {
      money: 0,
      items: [{ randomPool: RewardItemPool.ZMoveTm, quantity: 1 }],
    },
  },
  {
    slug: 'reach-tower-floor-100',
    name: 'Reach floor 100 of the Battle Tower',
    category: AchievementCategory.Battling,
    goal: MissionGoal.ClimbTowerFloors,
    target: 100,
    reward: {
      money: 0,
      items: [{ randomPool: RewardItemPool.DynamaxTm, quantity: 1 }],
    },
  },
  {
    slug: 'reach-level-100',
    name: 'Get a Pokémon to level 100',
    category: AchievementCategory.Collection,
    goal: MissionGoal.ReachLevel,
    target: 100,
    reward: { money: 0, items: [boostStones(10)] },
  },
  {
    slug: 'reach-boost-50',
    name: 'Reach +50 boost on any Pokémon',
    category: AchievementCategory.Collection,
    goal: MissionGoal.ReachBoost,
    target: 50,
    reward: {
      money: 0,
      items: [{ randomPool: RewardItemPool.ZMoveTm, quantity: 1 }],
    },
  },
  {
    slug: 'reach-boost-100',
    name: 'Reach +100 boost on any Pokémon',
    category: AchievementCategory.Collection,
    goal: MissionGoal.ReachBoost,
    target: 100,
    reward: { money: 0, items: [MASTER_BALL] },
  },
  {
    slug: 'mega-evolve-a-pokemon',
    name: 'Mega evolve a Pokémon',
    category: AchievementCategory.Collection,
    goal: MissionGoal.MegaEvolve,
    target: 1,
    reward: { money: 0, items: [boostStones(10)] },
  },
];
