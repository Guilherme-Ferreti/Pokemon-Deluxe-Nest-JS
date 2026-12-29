import z from 'zod';

export const playerSchema = z.object({ username: z.string() });
