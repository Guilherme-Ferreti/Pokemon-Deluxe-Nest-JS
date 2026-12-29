import z from 'zod';
import gameConfig from '../../../../config/game.config.js';

const { maxBoost } = gameConfig().pokemon;

export const useBoostStonesInputSchema = z.object({
  maxStones: z.int().min(1),
  targetBoost: z.int().min(1).max(maxBoost).nullish(),
});

export type UseBoostStonesInput = z.infer<typeof useBoostStonesInputSchema>;
