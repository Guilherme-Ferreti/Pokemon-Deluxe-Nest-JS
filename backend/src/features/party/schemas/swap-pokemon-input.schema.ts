import z from 'zod';

export const swapPokemonInputSchema = z.object({
  leavingPokemonId: z.uuid(),
});

export type SwapPokemonInput = z.infer<typeof swapPokemonInputSchema>;
