import z from 'zod';

export const getRulesResponseSchema = z.object({
  listingFee: z.number(),
  listingDays: z.number(),
  lookingForMaxLength: z.number(),
  maxOfferPokemon: z.number(),
  maxOfferItems: z.number(),
});
