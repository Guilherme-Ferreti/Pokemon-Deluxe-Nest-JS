import z from 'zod';
import gameConfig from '../../../../config/game.config.js';

const { maxActiveMoves } = gameConfig().pokemon;

export const takeTurnInputSchema = z.object({
  moveSlot: z.int().min(1).max(maxActiveMoves),
});

export type TakeTurnInput = z.infer<typeof takeTurnInputSchema>;
