import z from 'zod';

export const useBoostStonesResponseSchema = z.object({
  stonesUsed: z.number(),
  successes: z.number(),
  failures: z.number(),
  boostBefore: z.number(),
  boostAfter: z.number(),
});
