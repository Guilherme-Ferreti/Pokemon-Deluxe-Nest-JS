import { eq } from 'drizzle-orm';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import { pokemon } from '../../../../src/database/schemas/pokemon.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import { Ailment } from '../../../../src/common/types/ailment.enum.js';
import { GenderRate } from '../../../../src/common/types/gender-rate.enum.js';
import { Generation } from '../../../../src/common/types/generation.enum.js';
import { MoveCategory } from '../../../../src/common/types/move-category.enum.js';
import { MoveDamageClass } from '../../../../src/common/types/move-damage-class.enum.js';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { SpeciesTrait } from '../../../../src/common/types/species-trait.enum.js';
import { evolutionItems } from '../../../../src/database/schemas/evolutions-items.schema.js';
import { moves } from '../../../../src/database/schemas/moves.schema.js';
import { speciesBaseMoves } from '../../../../src/database/schemas/species-base-moves.schema.js';
import { speciesEvolutions } from '../../../../src/database/schemas/species-evolutions.schema.js';
import {
  type NewSpecies,
  species,
} from '../../../../src/database/schemas/species.schema.js';
import type { Database } from '../../../../src/database/types.js';

const FILLER_COUNT = 50;

export const buildSpecies = (
  name: string,
  pokedexNumber: number,
  attributes: Partial<NewSpecies> = {},
): NewSpecies => {
  const slug = name.toLowerCase().replaceAll(' ', '-');

  return {
    slug,
    name,
    pokedexNumber,
    pokedexOrder: pokedexNumber,
    types: [PokemonType.Normal],
    genus: `${name} Pokémon`,
    textEntry: `About ${name}.`,
    sprites: {
      backDefault: null,
      backFemale: null,
      backShiny: null,
      backShinyFemale: null,
      frontDefault: `${slug}-front.png`,
      frontFemale: null,
      frontShiny: null,
      frontShinyFemale: null,
    },
    portraits: { regular: `${slug}.png`, shiny: `${slug}-shiny.png` },
    generation: Generation.One,
    catchRate: 45,
    genderRate: GenderRate.RarelyFemale,
    ...attributes,
  };
};

/**
 * Ralts evolves into Kirlia, which evolves into Gardevoir or Gallade. The
 * fillers come last in the Pokédex and push the list onto a second page.
 */
export async function insertPokedexData(db: Database) {
  const psychicFairy = {
    types: [PokemonType.Psychic, PokemonType.Fairy],
    generation: Generation.Three,
  };

  const inserted = await db
    .insert(species)
    .values([
      buildSpecies('Mew', 151, {
        types: [PokemonType.Psychic],
        traits: [SpeciesTrait.Mythical],
      }),
      buildSpecies('Ralts', 280, psychicFairy),
      buildSpecies('Kirlia', 281, psychicFairy),
      buildSpecies('Gardevoir', 282, psychicFairy),
      buildSpecies('Gallade', 475, {
        types: [PokemonType.Psychic, PokemonType.Fighting],
        generation: Generation.Four,
      }),
      ...Array.from({ length: FILLER_COUNT }, (_, index) =>
        buildSpecies(
          `Filler ${String(index + 1).padStart(2, '0')}`,
          1001 + index,
          { generation: Generation.Nine },
        ),
      ),
    ])
    .returning({ id: species.id, slug: species.slug });

  const speciesId = (slug: string) =>
    inserted.find((row) => row.slug === slug)!.id;

  const [dawnStone] = await db
    .insert(evolutionItems)
    .values({
      slug: 'dawn-stone',
      name: 'Dawn Stone',
      description: 'Makes certain species evolve.',
      sprite: 'dawn-stone.png',
      price: 3000,
    })
    .returning();

  // Gallade goes in before Gardevoir to prove the evolutions are sorted.
  await db.insert(speciesEvolutions).values([
    {
      fromSpeciesId: speciesId('kirlia'),
      intoSpeciesId: speciesId('gallade'),
      evolutionItemId: dawnStone.id,
      gender: PokemonGender.Male,
    },
    {
      fromSpeciesId: speciesId('kirlia'),
      intoSpeciesId: speciesId('gardevoir'),
      minLevel: 30,
    },
    {
      fromSpeciesId: speciesId('ralts'),
      intoSpeciesId: speciesId('kirlia'),
      minLevel: 20,
    },
  ]);

  // Not in alphabetical order, to prove the moves are sorted.
  const insertedMoves = await db
    .insert(moves)
    .values([
      {
        slug: 'psychic',
        name: 'Psychic',
        type: PokemonType.Psychic,
        category: MoveCategory.Damage,
        damageClass: MoveDamageClass.Special,
        power: 90,
        accuracy: 100,
        pp: 10,
        generation: Generation.One,
        tmCode: 'TM001',
      },
      {
        slug: 'hypnosis',
        name: 'Hypnosis',
        type: PokemonType.Psychic,
        category: MoveCategory.Ailment,
        damageClass: MoveDamageClass.Status,
        accuracy: 60,
        pp: 20,
        ailment: Ailment.Sleep,
        ailmentChance: 100,
        generation: Generation.One,
        tmCode: 'TM002',
      },
    ])
    .returning({ id: moves.id });

  await db.insert(speciesBaseMoves).values(
    insertedMoves.map(({ id }) => ({
      speciesId: speciesId('kirlia'),
      moveId: id,
    })),
  );
}

/**
 * The user owns a shiny Kirlia, and another user a regular and a shiny one.
 * Returns a function that deletes everything but the given user.
 */
export async function insertCaughtKirlia(db: Database, userId: string) {
  const [kirlia] = await db
    .select({ id: species.id })
    .from(species)
    .where(eq(species.slug, 'kirlia'));

  const [ball] = await db
    .insert(pokeballs)
    .values({
      slug: 'pokedex-ball',
      name: 'Pokédex Ball',
      description: 'A ball.',
      type: PokeballType.Standard,
      catchRateMultiplier: 1,
    })
    .returning({ id: pokeballs.id });

  const [otherUser] = await db
    .insert(users)
    .values({
      username: 'Other_Trainer',
      email: 'other-trainer@example.com',
      password: 'not-a-real-hash',
    })
    .returning({ id: users.id });

  const caught = {
    speciesId: kirlia.id,
    pokeballId: ball.id,
    gender: PokemonGender.Female,
    caughtAt: new Date('2026-01-01'),
  };

  await db.insert(pokemon).values([
    { ...caught, userId, isShiny: true },
    { ...caught, userId: otherUser.id, isShiny: true },
    { ...caught, userId: otherUser.id, isShiny: false },
  ]);

  return async () => {
    await db.delete(pokemon).where(eq(pokemon.pokeballId, ball.id));
    await db.delete(users).where(eq(users.id, otherUser.id));
    await db.delete(pokeballs).where(eq(pokeballs.id, ball.id));
  };
}
