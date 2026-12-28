import z from 'zod';

export const setActiveMoveInputSchema = z.object({ moveId: z.uuid() });

export type SetActiveMoveInput = z.infer<typeof setActiveMoveInputSchema>;
