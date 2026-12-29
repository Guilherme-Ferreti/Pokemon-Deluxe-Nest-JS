import z from 'zod';

export const catchPokemonInputSchema = z.object({
  pokeballId: z.uuid('Select a Poké Ball.'),
});

export type CatchPokemonInput = z.infer<typeof catchPokemonInputSchema>;
