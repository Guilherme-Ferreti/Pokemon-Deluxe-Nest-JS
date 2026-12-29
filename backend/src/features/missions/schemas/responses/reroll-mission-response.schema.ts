import z from 'zod';

export const rerollMissionResponseSchema = z.object({
  description: z.string(),
});
