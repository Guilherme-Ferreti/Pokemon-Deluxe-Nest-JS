import z from 'zod';
import gameConfig from '../../../../config/game.config.js';

const { lookingForMaxLength } = gameConfig().trading;

export const createListingInputSchema = z.object({
  pokemonId: z.uuid(),
  lookingFor: z
    .string()
    .trim()
    .max(lookingForMaxLength)
    .transform((value) => value || null)
    .nullish(),
});

export type CreateListingInput = z.infer<typeof createListingInputSchema>;
