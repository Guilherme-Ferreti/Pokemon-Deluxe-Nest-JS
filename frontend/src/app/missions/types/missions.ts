export type MissionDifficulty = 'easy' | 'medium' | 'hard';

export type AchievementCategory = 'catching' | 'battling' | 'collection';

export type MissionReward = {
  money: number;
  items: { label: string; sprite: string | null }[];
};

export type Mission = {
  id: string;
  /** Only the dailies have one. */
  difficulty: MissionDifficulty | null;
  description: string;
  progress: number;
  target: number;
  isCompleted: boolean;
  isClaimed: boolean;
  reward: MissionReward;
  /** What the player has no room for. */
  overflowingItems: string[];
};

export type MissionAchievementGroup = {
  category: AchievementCategory;
  achievements: Mission[];
};

export type Missions = {
  dailies: Mission[];
  streakBonuses: Mission[];
  achievementGroups: MissionAchievementGroup[];
  resetsAt: string;
  streak: number;
  streakBonusEvery: number;
  isRerollUsed: boolean;
  maxStack: number;
};
