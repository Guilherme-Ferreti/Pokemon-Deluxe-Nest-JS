import z from 'zod';

export const buyItemResponseSchema = z.object({ money: z.number() });
