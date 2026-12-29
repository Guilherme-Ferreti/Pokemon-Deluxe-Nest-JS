import z from 'zod';

export const countClaimableResponseSchema = z.object({ count: z.number() });
