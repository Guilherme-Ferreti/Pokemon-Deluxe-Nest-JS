import z from 'zod';

export const claimMissionInputSchema = z.object({
  acceptOverflow: z.boolean().default(false),
});

export type ClaimMissionInput = z.infer<typeof claimMissionInputSchema>;
