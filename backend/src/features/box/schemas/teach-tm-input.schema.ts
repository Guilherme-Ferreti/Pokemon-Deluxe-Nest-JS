import z from 'zod';

export const teachTmInputSchema = z.object({ moveId: z.uuid() });

export type TeachTmInput = z.infer<typeof teachTmInputSchema>;
