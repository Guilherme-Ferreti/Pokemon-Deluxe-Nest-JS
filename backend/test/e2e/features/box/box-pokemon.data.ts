import { and, eq, inArray, like } from 'drizzle-orm';
import { Generation } from '../../../../src/common/types/generation.enum.js';
import { InventoryItemType } from '../../../../src/common/types/inventory-item-type.enum.js';
import { MoveCategory } from '../../../../src/common/types/move-category.enum.js';
import { MoveDamageClass } from '../../../../src/common/types/move-damage-class.enum.js';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { SpecialItemCategory } from '../../../../src/common/types/special-item-category.enum.js';
import { evolutionItems } from '../../../../src/database/schemas/evolutions-items.schema.js';
import { inventoryItems } from '../../../../src/database/schemas/inventory-items.schema.js';
import { moves } from '../../../../src/database/schemas/moves.schema.js';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import { pokemonMoves } from '../../../../src/database/schemas/pokemon-moves.schema.js';
import {
  type NewPokemon,
  pokemon,
} from '../../../../src/database/schemas/pokemon.schema.js';
import { specialItems } from '../../../../src/database/schemas/special-items.schema.js';
import { speciesBaseMoves } from '../../../../src/database/schemas/species-base-moves.schema.js';
import { speciesEvolutions } from '../../../../src/database/schemas/species-evolutions.schema.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { buildSpecies } from '../pokedex/pokedex.data.js';

const MOVES = [
  'Alpha',
  'Bravo',
  'Charlie',
  'Delta',
  'Echo',
  'Foxtrot',
] as const;

type MoveName = (typeof MOVES)[number];

/**
 * Viewmon evolves into Viewchar at level 30, or into Viewstone with a stone
 * and being female. Foxtrot is a Z-Move, and Viewchar's base moves are Alpha
 * and Echo.
 */
export async function insertBoxPokemonData(db: Database) {
  const [viewmon, viewchar, viewstone] = await db
    .insert(species)
    .values([
      buildSpecies('Viewmon', 5000, { types: [PokemonType.Fire] }),
      buildSpecies('Viewchar', 5001),
      buildSpecies('Viewstone', 5002),
    ])
    .returning({ id: species.id });

  const insertedMoves = await db
    .insert(moves)
    .values(
      MOVES.map((name, index) => ({
        slug: `view-${name.toLowerCase()}`,
        name,
        type: index === 1 ? PokemonType.Water : PokemonType.Fire,
        category: MoveCategory.Damage,
        damageClass: MoveDamageClass.Physical,
        power: name === 'Charlie' ? null : 40,
        accuracy: 100,
        pp: 10,
        isZMove: name === 'Foxtrot',
        generation: Generation.One,
        tmCode: `TM80${index}`,
      })),
    )
    .returning({ id: moves.id, name: moves.name });

  const moveId = (name: MoveName) =>
    insertedMoves.find((move) => move.name === name)!.id;

  await db.insert(speciesBaseMoves).values(
    (['Alpha', 'Echo'] as const).map((name) => ({
      speciesId: viewchar.id,
      moveId: moveId(name),
    })),
  );

  const [stone] = await db
    .insert(evolutionItems)
    .values({
      slug: 'view-stone',
      name: 'View Stone',
      description: 'A stone.',
      sprite: 'view-stone.png',
    })
    .returning({ id: evolutionItems.id });

  const [byStone, byLevel] = await db
    .insert(speciesEvolutions)
    .values([
      {
        fromSpeciesId: viewmon.id,
        intoSpeciesId: viewstone.id,
        evolutionItemId: stone.id,
        gender: PokemonGender.Female,
      },
      {
        fromSpeciesId: viewmon.id,
        intoSpeciesId: viewchar.id,
        minLevel: 30,
      },
    ])
    .returning({ id: speciesEvolutions.id });

  const [boostStone] = await db
    .insert(specialItems)
    .values({
      slug: 'boost-stone',
      name: 'Boost Stone',
      description: 'A stone.',
      category: SpecialItemCategory.BoostStone,
    })
    .returning({ id: specialItems.id });

  const [ball] = await db
    .insert(pokeballs)
    .values({
      slug: 'view-ball',
      name: 'View Ball',
      description: 'A ball.',
      sprite: 'view-ball.png',
      type: PokeballType.Standard,
      catchRateMultiplier: 1,
    })
    .returning({ id: pokeballs.id });

  const [otherUser] = await db
    .insert(users)
    .values({
      username: 'Other_Viewer',
      email: 'other-viewer@example.com',
      password: 'not-a-real-hash',
    })
    .returning({ id: users.id });

  const items = {
    boostStone: {
      itemType: InventoryItemType.SpecialItem,
      itemId: boostStone.id,
    },
    viewStone: { itemType: InventoryItemType.EvolutionItem, itemId: stone.id },
    tm: (name: MoveName) => ({
      itemType: InventoryItemType.Tm,
      itemId: moveId(name),
    }),
  };

  type Item = (typeof items)['boostStone'];

  return {
    otherUserId: otherUser.id,
    moveId,
    items,
    evolutionIds: { byStone: byStone.id, byLevel: byLevel.id },

    addPokemon: async (
      userId: string,
      attributes: Partial<NewPokemon> = {},
      knownMoves: Partial<Record<MoveName, number | null>> = {},
    ) => {
      const [added] = await db
        .insert(pokemon)
        .values({
          userId,
          speciesId: viewmon.id,
          pokeballId: ball.id,
          gender: PokemonGender.Male,
          caughtAt: new Date('2026-11-03T12:00:00Z'),
          ...attributes,
        })
        .returning({ id: pokemon.id });

      const rows = Object.entries(knownMoves).map(([name, slot]) => ({
        pokemonId: added.id,
        moveId: moveId(name as MoveName),
        slot,
      }));

      if (rows.length > 0) await db.insert(pokemonMoves).values(rows);

      return added.id;
    },

    give: async (userId: string, item: Item, quantity: number) => {
      await db.insert(inventoryItems).values({ userId, ...item, quantity });
    },

    countItem: async (userId: string, { itemId }: Item) => {
      const [stack] = await db
        .select({ quantity: inventoryItems.quantity })
        .from(inventoryItems)
        .where(
          and(
            eq(inventoryItems.userId, userId),
            eq(inventoryItems.itemId, itemId),
          ),
        );

      return stack.quantity;
    },

    /** The known moves by name, with their slot. */
    movesOf: async (pokemonId: string) => {
      const rows = await db
        .select({ name: moves.name, slot: pokemonMoves.slot })
        .from(pokemonMoves)
        .innerJoin(moves, eq(moves.id, pokemonMoves.moveId))
        .where(eq(pokemonMoves.pokemonId, pokemonId));

      return Object.fromEntries(rows.map(({ name, slot }) => [name, slot]));
    },

    deleteBoxPokemonData: async () => {
      await db.delete(pokemon).where(eq(pokemon.pokeballId, ball.id));
      await db.delete(users).where(eq(users.id, otherUser.id));
      await db.delete(pokeballs).where(eq(pokeballs.id, ball.id));
      await db
        .delete(species)
        .where(inArray(species.id, [viewmon.id, viewchar.id, viewstone.id]));
      await db.delete(evolutionItems).where(eq(evolutionItems.id, stone.id));
      await db.delete(specialItems).where(eq(specialItems.id, boostStone.id));
      await db.delete(moves).where(like(moves.slug, 'view-%'));
    },
  };
}
