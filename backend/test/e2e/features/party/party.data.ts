import { eq } from 'drizzle-orm';
import { PokeballType } from '../../../../src/common/types/pokeball-type.enum.js';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { pokeballs } from '../../../../src/database/schemas/pokeballs.schema.js';
import {
  type NewPokemon,
  pokemon,
} from '../../../../src/database/schemas/pokemon.schema.js';
import { species } from '../../../../src/database/schemas/species.schema.js';
import { users } from '../../../../src/database/schemas/users.schema.js';
import type { Database } from '../../../../src/database/types.js';
import { buildSpecies } from '../pokedex/pokedex.data.js';

/** Adds a Partymon species, and another user to own some of them. */
export async function insertPartyData(db: Database) {
  const [partymon] = await db
    .insert(species)
    .values(
      buildSpecies('Partymon', 4000, {
        types: [PokemonType.Fire, PokemonType.Flying],
      }),
    )
    .returning({ id: species.id });

  const [ball] = await db
    .insert(pokeballs)
    .values({
      slug: 'party-ball',
      name: 'Party Ball',
      description: 'A ball.',
      type: PokeballType.Standard,
      catchRateMultiplier: 1,
    })
    .returning({ id: pokeballs.id });

  const [otherUser] = await db
    .insert(users)
    .values({
      username: 'Other_Party',
      email: 'other-party@example.com',
      password: 'not-a-real-hash',
    })
    .returning({ id: users.id });

  return {
    otherUserId: otherUser.id,
    addPokemon: async (
      userId: string,
      partyPosition: number | null,
      attributes: Partial<NewPokemon> = {},
    ) => {
      const [added] = await db
        .insert(pokemon)
        .values({
          userId,
          speciesId: partymon.id,
          pokeballId: ball.id,
          gender: PokemonGender.Female,
          inParty: partyPosition !== null,
          partyPosition,
          caughtAt: new Date('2026-01-01'),
          ...attributes,
        })
        .returning({ id: pokemon.id });

      return added.id;
    },
    deletePartyData: async () => {
      await db.delete(pokemon).where(eq(pokemon.pokeballId, ball.id));
      await db.delete(users).where(eq(users.id, otherUser.id));
      await db.delete(pokeballs).where(eq(pokeballs.id, ball.id));
      await db.delete(species).where(eq(species.id, partymon.id));
    },
  };
}
