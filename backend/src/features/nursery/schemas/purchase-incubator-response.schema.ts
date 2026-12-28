import z from 'zod';

export const purchaseIncubatorResponseSchema = z.object({ money: z.number() });
