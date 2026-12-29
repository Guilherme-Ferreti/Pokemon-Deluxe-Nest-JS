import z from 'zod';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../../../config/game.config.js';

const { maxStack } = gameConfig().inventory;

export const buyItemInputSchema = z.object({
  itemType: z.enum([
    InventoryItemType.Pokeball,
    InventoryItemType.EvolutionItem,
    InventoryItemType.Tm,
  ]),
  itemId: z.uuid(),
  quantity: z.number().int().min(1).max(maxStack),
});

export type BuyItemInput = z.infer<typeof buyItemInputSchema>;
