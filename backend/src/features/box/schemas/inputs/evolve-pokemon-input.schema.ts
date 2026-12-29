import z from 'zod';

export const evolvePokemonInputSchema = z.object({
  speciesEvolutionId: z.uuid(),
});

export type EvolvePokemonInput = z.infer<typeof evolvePokemonInputSchema>;
