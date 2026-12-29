import z from 'zod';
import gameConfig from '../../../../config/game.config.js';

const { maxActiveMoves } = gameConfig().pokemon;

export const reorderActiveMovesInputSchema = z.object({
  moveIds: z.array(z.uuid()).min(1).max(maxActiveMoves),
});

export type ReorderActiveMovesInput = z.infer<
  typeof reorderActiveMovesInputSchema
>;
