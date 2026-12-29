import z from 'zod';
import { MissionDifficulty } from '../../../../common/types/mission-difficulty.enum.js';

export const getDailiesResponseSchema = z.object({
  missions: z.array(
    z
      .object({
        id: z.string(),
        difficulty: z.enum(MissionDifficulty),
        description: z.string(),
        progress: z.number(),
        target: z.number(),
        completedAt: z.date().nullable(),
      })
      .transform(({ completedAt, ...mission }) => ({
        ...mission,
        isCompleted: completedAt !== null,
      })),
  ),
  resetsAt: z.string(),
  streak: z.number(),
});
