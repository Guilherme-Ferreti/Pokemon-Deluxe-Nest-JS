import { eq } from 'drizzle-orm';
import { InventoryItemType } from '../../../../src/common/types/inventory-item-type.enum.js';
import { GenderRate } from '../../../../src/common/types/gender-rate.enum.js';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { inventoryItems } from '../../../../src/database/schemas/inventory-items.schema.js';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { buildSpecies } from '../pokedex/pokedex.data.js';

/**
 * Adds the only species found in eggs, and a ball the user has two of.
 * Returns their ids and a function that deletes them.
 */
export async function insertNurseryData(db: Database, userId: string) {
  const [egg] = await db
    .insert(species)
    .values(
      buildSpecies('Eggmon', 3000, {
        eggObtainable: true,
        genderRate: GenderRate.OnlyFemale,
      }),
    )
    .returning({ id: species.id });

  const [ball] = await db
    .insert(pokeballs)
    .values({
      slug: 'nursery-ball',
      name: 'Nursery Ball',
      description: 'A ball.',
      type: PokeballType.Standard,
      catchRateMultiplier: 1,
    })
    .returning({ id: pokeballs.id });

  await db.insert(inventoryItems).values({
    userId,
    itemType: InventoryItemType.Pokeball,
    itemId: ball.id,
    quantity: 2,
  });

  return {
    speciesId: egg.id,
    pokeballId: ball.id,
    deleteNurseryData: async () => {
      await db.delete(pokeballs).where(eq(pokeballs.id, ball.id));
      await db.delete(species).where(eq(species.id, egg.id));
    },
  };
}
