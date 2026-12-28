import z from 'zod';

export const createListingResponseSchema = z.object({
  id: z.string(),
  money: z.number(),
});
