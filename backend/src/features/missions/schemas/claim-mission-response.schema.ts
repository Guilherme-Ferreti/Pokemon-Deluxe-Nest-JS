import z from 'zod';
import { rewardSchema } from './reward.schema.js';

export const claimMissionResponseSchema = z.object({
  money: z.number(),
  reward: rewardSchema,
});
