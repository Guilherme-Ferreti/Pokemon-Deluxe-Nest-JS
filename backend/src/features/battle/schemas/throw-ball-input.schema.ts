import z from 'zod';

export const throwBallInputSchema = z.object({
  pokeballId: z.uuid('Select a Poké Ball.'),
});

export type ThrowBallInput = z.infer<typeof throwBallInputSchema>;
