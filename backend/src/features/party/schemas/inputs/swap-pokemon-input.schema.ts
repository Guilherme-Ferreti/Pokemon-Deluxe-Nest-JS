import z from 'zod';

export const swapPokemonInputSchema = z.object({
  joiningPokemonId: z.uuid(),
  leavingPokemonId: z.uuid(),
});

export type SwapPokemonInput = z.infer<typeof swapPokemonInputSchema>;
