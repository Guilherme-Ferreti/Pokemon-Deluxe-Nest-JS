import z from 'zod';
import gameConfig from '../../../../config/game.config.js';

const { maxPartySize } = gameConfig().user;

export const challengeGymInputSchema = z.object({
  pokemonIds: z
    .array(z.uuid())
    .min(1)
    .max(maxPartySize)
    .refine((ids) => new Set(ids).size === ids.length, {
      error: 'Each Pokémon can only be chosen once.',
    }),
});

export type ChallengeGymInput = z.infer<typeof challengeGymInputSchema>;
