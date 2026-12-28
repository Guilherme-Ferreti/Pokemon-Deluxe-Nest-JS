import { inArray } from 'drizzle-orm';
import { Generation } from '../../../../src/common/types/generation.enum.js';
import { MoveCategory } from '../../../../src/common/types/move-category.enum.js';
import { MoveDamageClass } from '../../../../src/common/types/move-damage-class.enum.js';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { evolutionItems } from '../../../../src/database/schemas/evolutions-items.schema.js';
import {
  type NewMove,
  moves,
} from '../../../../src/database/schemas/moves.schema.js';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import { tmRotations } from '../../../../src/database/schemas/tm-rotations.schema.js';
import type { Database } from '../../../../src/database/types.js';

const TM_COUNT = 12;

const buildBall = (name: string, price: number | null) => ({
  slug: `shop-${name.toLowerCase().replaceAll(' ', '-')}`,
  name,
  description: `About ${name}.`,
  type: PokeballType.Standard,
  catchRateMultiplier: 1,
  price,
});

const buildTm = (number: number, attributes: Partial<NewMove> = {}) => ({
  slug: `shop-tm-${number}`,
  name: `Shop Move ${number}`,
  type: PokemonType.Ice,
  category: MoveCategory.Damage,
  damageClass: MoveDamageClass.Special,
  power: 90,
  accuracy: 100,
  pp: 10,
  generation: Generation.One,
  tmCode: `TM${number}`,
  ...attributes,
});

/**
 * Adds items that are for sale and one of each kind that isn't, not in the
 * order they are listed. Returns their ids by slug, and a function that deletes
 * them and every TM rotation.
 */
export async function insertShopData(db: Database) {
  const balls = await db
    .insert(pokeballs)
    .values([
      buildBall('Ultra Ball', 1200),
      buildBall('Net Ball', 1000),
      buildBall('Dusk Ball', 1000),
      buildBall('Master Ball', null),
    ])
    .returning({ id: pokeballs.id, slug: pokeballs.slug });

  const evolution = await db
    .insert(evolutionItems)
    .values([
      {
        slug: 'shop-fire-stone',
        name: 'Fire Stone',
        description: 'Evolves Vulpix.',
        sprite: 'fire-stone.png',
        price: 3000,
      },
      {
        slug: 'shop-gengarite',
        name: 'Gengarite',
        description: 'Evolves Gengar.',
      },
    ])
    .returning({ id: evolutionItems.id, slug: evolutionItems.slug });

  const tms = await db
    .insert(moves)
    .values([
      ...Array.from({ length: TM_COUNT }, (_, index) => buildTm(801 + index)),
      buildTm(901, { isZMove: true }),
      buildTm(902, { isDynamaxMove: true }),
    ])
    .returning({ id: moves.id, slug: moves.slug });

  const rows = [...balls, ...evolution, ...tms];
  const ids = rows.map(({ id }) => id);

  return {
    ids: new Map(rows.map(({ id, slug }) => [slug, id])),
    deleteShopData: async () => {
      await db.delete(tmRotations);
      await db.delete(pokeballs).where(inArray(pokeballs.id, ids));
      await db.delete(evolutionItems).where(inArray(evolutionItems.id, ids));
      await db.delete(moves).where(inArray(moves.id, ids));
    },
  };
}
