import z from 'zod';
import gameConfig from '../../../../config/game.config.js';

const { playerTeamSize } = gameConfig().battleTower;

export const towerTeamInputSchema = z.object({
  pokemonIds: z
    .array(z.uuid())
    .length(playerTeamSize, {
      error: `Choose ${playerTeamSize} Pokémon.`,
    })
    .refine((ids) => new Set(ids).size === ids.length, {
      error: 'Each Pokémon can only be chosen once.',
    }),
});

export type TowerTeamInput = z.infer<typeof towerTeamInputSchema>;
