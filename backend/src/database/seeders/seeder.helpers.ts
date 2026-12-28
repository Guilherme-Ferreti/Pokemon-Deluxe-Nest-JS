import { and, asc, eq } from 'drizzle-orm';
import { randomInt } from 'node:crypto';
import gameConfig from '../../config/game.config.js';
import { rollGender } from '../../features/pokemon/mechanics/gender.js';
import { moves } from '../schemas/moves.schema.js';
import { pokemonMoves } from '../schemas/pokemon-moves.schema.js';
import { pokemon, type NewPokemon } from '../schemas/pokemon.schema.js';
import { speciesBaseMoves } from '../schemas/species-base-moves.schema.js';
import { type Species, species } from '../schemas/species.schema.js';
import type { SeedDatabase } from './seeder.types.js';

export type SeedSpecies = Pick<Species, 'id' | 'genderRate'>;

const BATCH_SIZE = 1000;
export const MINUTE_IN_MS = 60 * 1000;
export const HOUR_IN_MS = 60 * MINUTE_IN_MS;
export const DAY_IN_MS = 24 * HOUR_IN_MS;
export const YEAR_IN_MS = 365 * DAY_IN_MS;

const { maxLevel, maxBoost, experiencePerLevel, maxActiveMoves } =
  gameConfig().pokemon;

export function buildPokemon(
  userId: string,
  { id, genderRate }: SeedSpecies,
  attributes: Pick<
    NewPokemon,
    'pokeballId' | 'isShiny' | 'inParty' | 'partyPosition'
  >,
): NewPokemon {
  const level = randomInt(1, maxLevel + 1);

  return {
    userId,
    originalUserId: userId,
    speciesId: id,
    level,
    experience: level * experiencePerLevel,
    boost: randomInt(0, maxBoost + 1),
    gender: rollGender(genderRate),
    caughtAt: fromNow(-randomInt(YEAR_IN_MS)),
    ...attributes,
  };
}

export async function insertPokemonWithMoves(
  db: SeedDatabase,
  pokemonRows: NewPokemon[],
) {
  const moveIds = await getBaseMoveIdsBySpecies(db);

  for (const rows of inBatches(pokemonRows)) {
    const created = await db
      .insert(pokemon)
      .values(rows)
      .returning({ id: pokemon.id, speciesId: pokemon.speciesId });

    await db.insert(pokemonMoves).values(
      created.flatMap(({ id, speciesId }) =>
        (moveIds.get(speciesId) ?? []).map((moveId, index) => ({
          pokemonId: id,
          moveId,
          slot: index + 1,
        })),
      ),
    );
  }
}

export async function getSpeciesIdsBySlug(
  db: SeedDatabase,
): Promise<Map<string, string>> {
  const rows = await db
    .select({ id: species.id, slug: species.slug })
    .from(species);

  return new Map(rows.map(({ id, slug }) => [slug, id]));
}

export async function getRegularMoveIdsBySlug(
  db: SeedDatabase,
): Promise<Map<string, string>> {
  const rows = await db
    .select({ id: moves.id, slug: moves.slug })
    .from(moves)
    .where(and(eq(moves.isZMove, false), eq(moves.isDynamaxMove, false)));

  return new Map(rows.map(({ id, slug }) => [slug, id]));
}

async function getBaseMoveIdsBySpecies(
  db: SeedDatabase,
): Promise<Map<string, string[]>> {
  const rows = await db
    .select({
      speciesId: speciesBaseMoves.speciesId,
      moveId: speciesBaseMoves.moveId,
    })
    .from(speciesBaseMoves)
    .innerJoin(moves, eq(moves.id, speciesBaseMoves.moveId))
    .orderBy(asc(moves.name));

  const moveIds = new Map<string, string[]>();

  for (const { speciesId, moveId } of rows) {
    const ids = moveIds.get(speciesId) ?? [];

    if (ids.length < maxActiveMoves) moveIds.set(speciesId, [...ids, moveId]);
  }

  return moveIds;
}

export const fromNow = (milliseconds: number) =>
  new Date(Date.now() + milliseconds);

export const rollPercentage = (percentage: number) =>
  randomInt(100) < percentage;

export function pickRandom<T>(items: T[]): T {
  return items[randomInt(items.length)];
}

export function pickRandomItems<T>(items: T[], amount: number) {
  const picked = new Set<T>();

  while (picked.size < Math.min(amount, items.length)) {
    picked.add(pickRandom(items));
  }

  return [...picked];
}

function* inBatches<T>(rows: T[]) {
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    yield rows.slice(i, i + BATCH_SIZE);
  }
}
