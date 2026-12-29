import z from 'zod';
import { MissionDifficulty } from '../../../../common/types/mission-difficulty.enum.js';
import { AchievementCategory } from '../../content/achievements.js';
import { rewardSchema } from './reward.schema.js';

const missionSchema = z
  .object({
    id: z.string(),
    difficulty: z.enum(MissionDifficulty).nullable(),
    description: z.string(),
    progress: z.number(),
    target: z.number(),
    completedAt: z.date().nullable(),
    claimedAt: z.date().nullable(),
    reward: rewardSchema,
    overflowingItems: z.array(z.string()),
  })
  .transform(({ completedAt, claimedAt, ...mission }) => ({
    ...mission,
    isCompleted: completedAt !== null,
    isClaimed: claimedAt !== null,
  }));

export const getMissionsResponseSchema = z.object({
  dailies: z.array(missionSchema),
  streakBonuses: z.array(missionSchema),
  achievementGroups: z.array(
    z.object({
      category: z.enum(AchievementCategory),
      achievements: z.array(missionSchema),
    }),
  ),
  resetsAt: z.string(),
  streak: z.number(),
  streakBonusEvery: z.number(),
  isRerollUsed: z.boolean(),
  maxStack: z.number(),
});
