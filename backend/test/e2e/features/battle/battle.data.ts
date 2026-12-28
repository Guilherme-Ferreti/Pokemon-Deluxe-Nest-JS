import { eq, inArray } from 'drizzle-orm';
import { GenderRate } from '../../../../src/common/types/gender-rate.enum.js';
import { Generation } from '../../../../src/common/types/generation.enum.js';
import { MoveCategory } from '../../../../src/common/types/move-category.enum.js';
import { MoveDamageClass } from '../../../../src/common/types/move-damage-class.enum.js';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { InventoryItemType } from '../../../../src/common/types/inventory-item-type.enum.js';
import { inventoryItems } from '../../../../src/database/schemas/inventory-items.schema.js';
import { moves } from '../../../../src/database/schemas/moves.schema.js';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import { pokemonMoves } from '../../../../src/database/schemas/pokemon-moves.schema.js';
import {
  type NewPokemon,
  pokemon,
} from '../../../../src/database/schemas/pokemon.schema.js';
import { speciesBaseMoves } from '../../../../src/database/schemas/species-base-moves.schema.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { buildSpecies } from '../pokedex/pokedex.data.js';

/** Battlemon only knows Battle Tap, which always hits; Wildmon has five moves. */
export async function insertBattleData(db: Database) {
  const [battlemon, wildmon] = await db
    .insert(species)
    .values([
      buildSpecies('Battlemon', 4100, { types: [PokemonType.Electric] }),
      buildSpecies('Wildmon', 4101, {
        types: [PokemonType.Normal, PokemonType.Flying],
        catchRate: 45,
        genderRate: GenderRate.Equal,
      }),
    ])
    .returning({ id: species.id, name: species.name, types: species.types });

  const insertedMoves = await db
    .insert(moves)
    .values(
      ['Tap', 'Wave 1', 'Wave 2', 'Wave 3', 'Wave 4', 'Wave 5'].map(
        (name, index) => ({
          slug: `battle-${name.toLowerCase().replace(' ', '-')}`,
          name: `Battle ${name}`,
          type: PokemonType.Normal,
          category: MoveCategory.Damage,
          damageClass: MoveDamageClass.Physical,
          power: 40,
          accuracy: 100,
          pp: 10,
          generation: Generation.One,
          tmCode: `BTL${index}`,
        }),
      ),
    )
    .returning({ id: moves.id });

  const [tapId, ...waveIds] = insertedMoves.map(({ id }) => id);

  await db
    .insert(speciesBaseMoves)
    .values(waveIds.map((moveId) => ({ speciesId: wildmon.id, moveId })));

  const [ball, masterBall, quickBall] = await db
    .insert(pokeballs)
    .values(
      ['Battle Ball', 'Master Ball', 'Quick Ball'].map((name) => ({
        slug: name.toLowerCase().replace(' ', '-'),
        name,
        description: 'A ball.',
        type: PokeballType.Standard,
        catchRateMultiplier: 1,
      })),
    )
    .returning({ id: pokeballs.id });

  return {
    battlemon,
    wildmon,
    tapId,
    waveIds,
    ballId: ball.id,
    masterBallId: masterBall.id,
    quickBallId: quickBall.id,
    addBalls: (userId: string, itemId: string, quantity: number) =>
      db.insert(inventoryItems).values({
        userId,
        itemType: InventoryItemType.Pokeball,
        itemId,
        quantity,
      }),
    addPokemon: async (
      userId: string,
      partyPosition: number | null,
      attributes: Partial<NewPokemon> = {},
    ) => {
      const [added] = await db
        .insert(pokemon)
        .values({
          userId,
          speciesId: battlemon.id,
          pokeballId: ball.id,
          gender: PokemonGender.Female,
          inParty: partyPosition !== null,
          partyPosition,
          caughtAt: new Date('2026-01-01'),
          experience: (attributes.level ?? 1) * 1000,
          ...attributes,
        })
        .returning({ id: pokemon.id });

      await db.insert(pokemonMoves).values([
        { pokemonId: added.id, moveId: tapId, slot: 1 },
        { pokemonId: added.id, moveId: waveIds[0], slot: null },
      ]);

      return added.id;
    },
    deleteBattleData: async () => {
      await db.delete(pokemon).where(eq(pokemon.pokeballId, ball.id));
      await db
        .delete(pokeballs)
        .where(inArray(pokeballs.id, [ball.id, masterBall.id, quickBall.id]));
      await db
        .delete(species)
        .where(inArray(species.id, [battlemon.id, wildmon.id]));
      await db.delete(moves).where(inArray(moves.id, [tapId, ...waveIds]));
    },
  };
}
