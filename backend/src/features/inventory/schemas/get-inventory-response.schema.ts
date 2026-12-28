import z from 'zod';

const ownedItemsSchema = z.array(
  z.object({
    id: z.string(),
    slug: z.string(),
    name: z.string(),
    sprite: z.string().nullable(),
    description: z.string(),
    quantity: z.number(),
  }),
);

export const getInventoryResponseSchema = z.object({
  pokeballs: ownedItemsSchema,
  evolutionItems: ownedItemsSchema,
  tms: ownedItemsSchema,
  boostStones: ownedItemsSchema,
  keyItems: ownedItemsSchema,
  isXpShareEnabled: z.boolean(),
});
