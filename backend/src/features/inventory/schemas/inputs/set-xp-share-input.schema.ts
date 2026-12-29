import z from 'zod';

export const setXpShareInputSchema = z.object({
  isEnabled: z.boolean(),
});

export type SetXpShareInput = z.infer<typeof setXpShareInputSchema>;
