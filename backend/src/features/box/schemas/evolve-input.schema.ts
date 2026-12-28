import z from 'zod';

export const evolveInputSchema = z.object({ speciesEvolutionId: z.uuid() });

export type EvolveInput = z.infer<typeof evolveInputSchema>;
