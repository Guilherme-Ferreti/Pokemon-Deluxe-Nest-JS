import z from 'zod';

export const setLockInputSchema = z.object({ isLocked: z.boolean() });

export type SetLockInput = z.infer<typeof setLockInputSchema>;
