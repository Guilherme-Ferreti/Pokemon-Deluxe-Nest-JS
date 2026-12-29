import z from 'zod';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../../../config/game.config.js';

const {
  inventory: { maxStack },
  trading: { maxOfferPokemon, maxOfferItems },
} = gameConfig();

const isUnique = (values: string[]) => new Set(values).size === values.length;

export const makeOfferInputSchema = z
  .object({
    pokemonIds: z
      .array(z.uuid())
      .max(maxOfferPokemon)
      .refine(isUnique, "An offer can't have the same Pokémon twice."),
    items: z
      .array(
        z.object({
          itemType: z.enum(InventoryItemType),
          itemId: z.uuid(),
          quantity: z.int().min(1).max(maxStack),
        }),
      )
      .max(maxOfferItems)
      .refine(
        (items) => isUnique(items.map(({ itemId }) => itemId)),
        "An offer can't have the same item twice.",
      ),
  })
  .refine(({ pokemonIds, items }) => pokemonIds.length + items.length > 0, {
    path: ['pokemonIds'],
    error: 'An offer needs at least one Pokémon or item.',
  });

export type MakeOfferInput = z.infer<typeof makeOfferInputSchema>;
