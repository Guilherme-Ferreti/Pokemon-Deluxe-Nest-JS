import z from 'zod';
import gameConfig from '../../../../config/game.config.js';

const { maxPartySize } = gameConfig().user;

export const reorderPartyInputSchema = z.object({
  pokemonIds: z.array(z.uuid()).min(1).max(maxPartySize),
});

export type ReorderPartyInput = z.infer<typeof reorderPartyInputSchema>;
