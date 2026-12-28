import { inArray } from 'drizzle-orm';
import { Generation } from '../../../../src/common/types/generation.enum.js';
import { InventoryItemType } from '../../../../src/common/types/inventory-item-type.enum.js';
import { MoveCategory } from '../../../../src/common/types/move-category.enum.js';
import { MoveDamageClass } from '../../../../src/common/types/move-damage-class.enum.js';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { SpecialItemCategory } from '../../../../src/common/types/special-item-category.enum.js';
import { evolutionItems } from '../../../../src/database/schemas/evolutions-items.schema.js';
import { moves } from '../../../../src/database/schemas/moves.schema.js';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import { specialItems } from '../../../../src/database/schemas/special-items.schema.js';
import type { Database } from '../../../../src/database/types.js';

const ball = {
  description: 'A ball.',
  type: PokeballType.Standard,
  catchRateMultiplier: 1,
};

const move = {
  type: PokemonType.Ice,
  category: MoveCategory.Damage,
  damageClass: MoveDamageClass.Special,
  power: 90,
  accuracy: 100,
  pp: 10,
  generation: Generation.One,
};

/**
 * Adds items of every type, not in the order they are listed.
 * Returns them by slug, and a function that deletes them.
 */
export async function insertItems(db: Database) {
  const balls = await db
    .insert(pokeballs)
    .values([
      { ...ball, slug: 'inventory-ultra-ball', name: 'Ultra Ball' },
      { ...ball, slug: 'inventory-great-ball', name: 'Great Ball' },
    ])
    .returning();

  const [stone] = await db
    .insert(evolutionItems)
    .values({
      slug: 'inventory-stone',
      name: 'Fire Stone',
      description: 'Evolves Vulpix.',
      sprite: 'fire-stone.png',
    })
    .returning();

  const tms = await db
    .insert(moves)
    .values([
      { ...move, slug: 'inventory-beam', name: 'A Beam', tmCode: 'TM399' },
      { ...move, slug: 'inventory-quake', name: 'Quake', tmCode: 'TM047' },
    ])
    .returning();

  const special = await db
    .insert(specialItems)
    .values([
      {
        slug: 'boost-stone',
        name: 'Boost Stone',
        description: 'May raise a boost.',
        category: SpecialItemCategory.BoostStone,
      },
      {
        slug: 'xp-share',
        name: 'XP Share',
        description: 'Shares XP.',
        sprite: 'xp-share.png',
        category: SpecialItemCategory.KeyItem,
      },
    ])
    .returning();

  const toItems = (
    itemType: InventoryItemType,
    rows: { id: string; slug: string }[],
  ) => rows.map(({ id, slug }) => [slug, { itemType, itemId: id }] as const);

  const items = new Map([
    ...toItems(InventoryItemType.Pokeball, balls),
    ...toItems(InventoryItemType.EvolutionItem, [stone]),
    ...toItems(InventoryItemType.Tm, tms),
    ...toItems(InventoryItemType.SpecialItem, special),
  ]);

  const ids = [...items.values()].map(({ itemId }) => itemId);

  return {
    items,
    deleteItems: async () => {
      await db.delete(pokeballs).where(inArray(pokeballs.id, ids));
      await db.delete(evolutionItems).where(inArray(evolutionItems.id, ids));
      await db.delete(moves).where(inArray(moves.id, ids));
      await db.delete(specialItems).where(inArray(specialItems.id, ids));
    },
  };
}
