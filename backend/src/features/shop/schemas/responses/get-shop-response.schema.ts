import z from 'zod';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import { PokemonType } from '../../../../common/types/pokemon-type.enum.js';

const buyableItemSchema = z.object({
  id: z.string(),
  itemType: z.enum(InventoryItemType),
  slug: z.string(),
  name: z.string(),
  sprite: z.string().nullable(),
  price: z.number(),
  ownedQuantity: z.number(),
});

const shopItemsSchema = z.array(
  buyableItemSchema.extend({ description: z.string() }),
);

export const getShopResponseSchema = z.object({
  pokeballs: shopItemsSchema,
  evolutionItems: shopItemsSchema,
  tms: z.array(
    buyableItemSchema.extend({
      type: z.enum(PokemonType),
      power: z.number().nullable(),
    }),
  ),
  maxStack: z.number(),
  confirmPurchaseOver: z.number(),
});
