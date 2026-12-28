import z from 'zod';
import gameConfig from '../../../config/game.config.js';

const { maxActiveMoves } = gameConfig().pokemon;

export const setActiveMoveInputSchema = z.object({
  moveId: z.uuid(),
  slot: z.int().min(1).max(maxActiveMoves),
});

export type SetActiveMoveInput = z.infer<typeof setActiveMoveInputSchema>;
