import { inArray, eq } from 'drizzle-orm';
import { Generation } from '../../../../src/common/types/generation.enum.js';
import { MoveCategory } from '../../../../src/common/types/move-category.enum.js';
import { MoveDamageClass } from '../../../../src/common/types/move-damage-class.enum.js';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { SpeciesTrait } from '../../../../src/common/types/species-trait.enum.js';
import { moves } from '../../../../src/database/schemas/moves.schema.js';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import { pokemonMoves } from '../../../../src/database/schemas/pokemon-moves.schema.js';
import { pokemon } from '../../../../src/database/schemas/pokemon.schema.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { buildSpecies } from '../pokedex/pokedex.data.js';

const FILLER_COUNT = 12;

const buildMove = (name: string, tmCode: string) => ({
  slug: name.toLowerCase().replaceAll(' ', '-'),
  name,
  type: PokemonType.Normal,
  category: MoveCategory.Damage,
  damageClass: MoveDamageClass.Physical,
  power: 40,
  accuracy: 100,
  pp: 35,
  generation: Generation.One,
  tmCode,
});

/**
 * Fills the user's box with a shiny Boxmew, a Boxchar and the fillers, which
 * were caught first and push the list onto a second page. Another user owns a
 * Boxmew too. Returns a function that deletes everything but the given user.
 */
export async function insertBoxData(db: Database, userId: string) {
  const insertedSpecies = await db
    .insert(species)
    .values([
      buildSpecies('Boxfiller', 2000),
      buildSpecies('Boxchar', 2001, {
        types: [PokemonType.Fire, PokemonType.Flying],
        generation: Generation.Two,
      }),
      buildSpecies('Boxmew', 2002, {
        types: [PokemonType.Psychic],
        traits: [SpeciesTrait.Mythical],
        generation: Generation.Two,
        sprites: {
          backDefault: null,
          backFemale: null,
          backShiny: null,
          backShinyFemale: null,
          frontDefault: 'boxmew-front.png',
          frontFemale: null,
          frontShiny: 'boxmew-shiny-front.png',
          frontShinyFemale: null,
        },
      }),
    ])
    .returning({ id: species.id });
  const [filler, boxchar, boxmew] = insertedSpecies;

  const insertedMoves = await db
    .insert(moves)
    .values([
      buildMove('Box Growl', 'TM901'),
      buildMove('Box Tackle', 'TM902'),
      buildMove('Box Forgotten', 'TM903'),
    ])
    .returning({ id: moves.id });
  const [growl, tackle, forgotten] = insertedMoves;

  const [ball] = await db
    .insert(pokeballs)
    .values({
      slug: 'box-ball',
      name: 'Box Ball',
      description: 'A ball.',
      type: PokeballType.Standard,
      catchRateMultiplier: 1,
    })
    .returning({ id: pokeballs.id });

  const [otherUser] = await db
    .insert(users)
    .values({
      username: 'Other_Owner',
      email: 'other-owner@example.com',
      password: 'not-a-real-hash',
    })
    .returning({ id: users.id });

  const shared = { pokeballId: ball.id, gender: PokemonGender.Genderless };
  const shinyBoxmew = {
    ...shared,
    speciesId: boxmew.id,
    level: 50,
    experience: 5000,
    isShiny: true,
    inParty: true,
    partyPosition: 1,
    caughtAt: new Date('2026-03-01'),
  };

  const [{ id: shinyBoxmewId }] = await db
    .insert(pokemon)
    .values([
      { ...shinyBoxmew, userId },
      { ...shinyBoxmew, userId: otherUser.id },
      {
        ...shared,
        userId,
        speciesId: boxchar.id,
        level: 60,
        experience: 100,
        isOnTradeHold: true,
        caughtAt: new Date('2026-02-01'),
      },
      ...Array.from({ length: FILLER_COUNT }, () => ({
        ...shared,
        userId,
        speciesId: filler.id,
        caughtAt: new Date('2026-01-01'),
      })),
    ])
    .returning({ id: pokemon.id });

  // Not in slot order, to prove the moves are sorted.
  await db.insert(pokemonMoves).values([
    { pokemonId: shinyBoxmewId, moveId: growl.id, slot: 2 },
    { pokemonId: shinyBoxmewId, moveId: tackle.id, slot: 1 },
    { pokemonId: shinyBoxmewId, moveId: forgotten.id, slot: null },
  ]);

  const ids = (rows: { id: string }[]) => rows.map(({ id }) => id);

  return async () => {
    await db.delete(pokemon).where(eq(pokemon.pokeballId, ball.id));
    await db.delete(users).where(eq(users.id, otherUser.id));
    await db.delete(pokeballs).where(eq(pokeballs.id, ball.id));
    await db.delete(moves).where(inArray(moves.id, ids(insertedMoves)));
    await db.delete(species).where(inArray(species.id, ids(insertedSpecies)));
  };
}
