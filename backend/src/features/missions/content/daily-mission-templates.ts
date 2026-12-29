import { InventoryItemType } from '../../../common/types/inventory-item-type.enum.js';
import { MissionDifficulty } from '../../../common/types/mission-difficulty.enum.js';
import { MissionGoal } from '../../../common/types/mission-goal.enum.js';
import type { MissionReward } from '../../../common/types/mission-reward.js';
import { RewardItemPool } from '../../../common/types/reward-item-pool.enum.js';
import { BOOST_STONE_SLUG } from '../../inventory/utils/special-item-slugs.js';

type Range = [min: number, max: number];

interface RolledDetails {
  target: number;
  type: string;
  area: string;
  level: number;
}

export interface DailyMissionTemplate {
  difficulty: MissionDifficulty;
  goal: MissionGoal;
  target: Range;
  /** What is rolled along with the target. */
  parameters?: { type?: 'any'; area?: 'any'; level?: Range };
  describe: (rolled: RolledDetails) => string;
  reward: MissionReward;
}

const { Pokeball, SpecialItem } = InventoryItemType;

const balls = (slug: string, quantity: number) => ({
  itemType: Pokeball,
  slug,
  quantity,
});

const boostStones = (quantity: number) => ({
  itemType: SpecialItem,
  slug: BOOST_STONE_SLUG,
  quantity,
});

/** Each day, one template of each difficulty is rolled into a mission. */
export const DAILY_MISSION_TEMPLATES: DailyMissionTemplate[] = [
  {
    difficulty: MissionDifficulty.Easy,
    goal: MissionGoal.CatchPokemon,
    target: [5, 10],
    describe: ({ target }) => `Catch ${target} Pokémon`,
    reward: { money: 1000, items: [balls('poke-ball', 5)] },
  },
  {
    difficulty: MissionDifficulty.Easy,
    goal: MissionGoal.CatchPokemonOfType,
    target: [3, 5],
    parameters: { type: 'any' },
    describe: ({ target, type }) => `Catch ${target} ${type} Pokémon`,
    reward: { money: 1500, items: [balls('great-ball', 3)] },
  },
  {
    difficulty: MissionDifficulty.Easy,
    goal: MissionGoal.WinWildBattles,
    target: [3, 5],
    describe: ({ target }) => `Win ${target} wild battles`,
    reward: { money: 1500, items: [] },
  },
  {
    difficulty: MissionDifficulty.Easy,
    goal: MissionGoal.HatchEggs,
    target: [1, 2],
    describe: ({ target }) =>
      `Hatch ${target} ${target === 1 ? 'egg' : 'eggs'}`,
    reward: { money: 2000, items: [] },
  },
  {
    difficulty: MissionDifficulty.Medium,
    goal: MissionGoal.WinTrainerBattles,
    target: [3, 5],
    describe: ({ target }) => `Win ${target} battles against trainers`,
    reward: { money: 3000, items: [boostStones(1)] },
  },
  {
    difficulty: MissionDifficulty.Medium,
    goal: MissionGoal.CatchPokemonInArea,
    target: [3, 5],
    parameters: { area: 'any' },
    describe: ({ target, area }) => `Catch ${target} Pokémon in the ${area}`,
    reward: {
      money: 3000,
      items: [{ randomPool: RewardItemPool.NormalTm, quantity: 1 }],
    },
  },
  {
    difficulty: MissionDifficulty.Medium,
    goal: MissionGoal.EvolvePokemon,
    target: [1, 2],
    describe: ({ target }) => `Evolve ${target} Pokémon`,
    reward: { money: 3000, items: [boostStones(1)] },
  },
  {
    difficulty: MissionDifficulty.Hard,
    goal: MissionGoal.CatchPokemonAtLevel,
    target: [1, 1],
    parameters: { level: [50, 60] },
    describe: ({ level }) => `Catch a Pokémon at level ${level} or higher`,
    reward: { money: 0, items: [boostStones(3)] },
  },
  {
    difficulty: MissionDifficulty.Hard,
    goal: MissionGoal.WinTrainerBattles,
    target: [8, 10],
    describe: ({ target }) => `Win ${target} battles against trainers`,
    reward: { money: 0, items: [boostStones(2), balls('ultra-ball', 3)] },
  },
  {
    difficulty: MissionDifficulty.Hard,
    goal: MissionGoal.ClimbTowerFloors,
    target: [10, 15],
    describe: ({ target }) => `Climb ${target} Battle Tower floors in one run`,
    reward: { money: 0, items: [boostStones(3)] },
  },
];
