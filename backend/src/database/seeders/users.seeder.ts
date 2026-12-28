import { PasswordHasher } from '@nestjs/authentication';
import { asc, eq } from 'drizzle-orm';
import { randomInt } from 'node:crypto';
import { InventoryItemType } from '../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../config/game.config.js';
import { rollGender } from '../../features/pokemon/mechanics/gender.js';
import { evolutionItems } from '../schemas/evolutions-items.schema.js';
import {
  incubations,
  type NewIncubation,
} from '../schemas/incubations.schema.js';
import {
  inventoryItems,
  type NewInventoryItem,
} from '../schemas/inventory-items.schema.js';
import { moves } from '../schemas/moves.schema.js';
import { pokeballs } from '../schemas/pokeballs.schema.js';
import { pokemonMoves } from '../schemas/pokemon-moves.schema.js';
import { pokemon, type NewPokemon } from '../schemas/pokemon.schema.js';
import { specialItems } from '../schemas/special-items.schema.js';
import { speciesBaseMoves } from '../schemas/species-base-moves.schema.js';
import { species, type Species } from '../schemas/species.schema.js';
import { users } from '../schemas/users.schema.js';
import type { SeedDatabase } from './seeder.types.js';

type SeedSpecies = Pick<Species, 'id' | 'genderRate'>;

const BATCH_SIZE = 1000;
const PARTY_SIZE = 5;
const SHINY_PERCENTAGE = 10;
const TM_COUNT = 10;
const PURCHASED_INCUBATOR_INDEXES = [1, 2, 3, 4, 5, 6];
const MINUTE_IN_MS = 60 * 1000;
const HOUR_IN_MS = 60 * MINUTE_IN_MS;
const DAY_IN_MS = 24 * HOUR_IN_MS;
const YEAR_IN_MS = 365 * DAY_IN_MS;

const { maxLevel, maxBoost, experiencePerLevel, maxActiveMoves } =
  gameConfig().pokemon;

export async function run(db: SeedDatabase) {
  const userId = await createUser(db);

  await addPokemon(db, userId);
  await addIncubations(db, userId);
  await addItemsToInventory(db, userId);
}

async function createUser(db: SeedDatabase): Promise<string> {
  const [user] = await db
    .insert(users)
    .values({
      name: 'Test User',
      email: 'test@example.com',
      emailVerifiedAt: new Date(),
      password: await new PasswordHasher().hash('password'),
      money: 1_000_000,
      purchasedIncubatorIndexes: PURCHASED_INCUBATOR_INDEXES,
    })
    .returning({ id: users.id });

  return user.id;
}

async function addPokemon(db: SeedDatabase, userId: string) {
  const allSpecies = await db
    .select({ id: species.id, genderRate: species.genderRate })
    .from(species)
    .orderBy(asc(species.pokedexOrder));
  const balls = await db.select({ id: pokeballs.id }).from(pokeballs);

  const toRow = (
    { id, genderRate }: SeedSpecies,
    attributes: Pick<NewPokemon, 'isShiny' | 'inParty' | 'partyPosition'>,
  ): NewPokemon => {
    const level = randomInt(1, maxLevel + 1);

    return {
      userId,
      originalUserId: userId,
      speciesId: id,
      pokeballId: pickRandom(balls).id,
      level,
      experience: level * experiencePerLevel,
      boost: randomInt(0, maxBoost + 1),
      gender: rollGender(genderRate),
      caughtAt: fromNow(-randomInt(YEAR_IN_MS)),
      ...attributes,
    };
  };

  const party = pickRandomSpecies(allSpecies, PARTY_SIZE).map((row, index) =>
    toRow(row, {
      isShiny: rollShiny(),
      inParty: true,
      partyPosition: index + 1,
    }),
  );

  // One regular and one shiny of every species.
  const box = allSpecies.flatMap((row) =>
    [false, true].map((isShiny) => toRow(row, { isShiny })),
  );

  const moveIds = await getBaseMoveIdsBySpecies(db);

  for (const rows of inBatches([...party, ...box])) {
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

async function addIncubations(db: SeedDatabase, userId: string) {
  const eggSpecies = await db
    .select({ id: species.id, genderRate: species.genderRate })
    .from(species)
    .where(eq(species.eggObtainable, true));

  const toRow = (
    incubatorIndex: number,
    dates: Pick<NewIncubation, 'readyToHatchAt' | 'hatchedAt' | 'caughtAt'>,
  ): NewIncubation => {
    const { id, genderRate } = pickRandom(eggSpecies);

    return {
      userId,
      incubatorIndex,
      speciesId: id,
      gender: rollGender(genderRate),
      isShiny: rollShiny(),
      ...dates,
    };
  };

  const incubating = { readyToHatchAt: fromNow(HOUR_IN_MS) };
  const readyToHatch = { readyToHatchAt: fromNow(0) };
  const readyToCatch = {
    readyToHatchAt: fromNow(-MINUTE_IN_MS),
    hatchedAt: fromNow(0),
  };
  const completed = {
    readyToHatchAt: fromNow(-YEAR_IN_MS),
    hatchedAt: fromNow(-60 * DAY_IN_MS),
    caughtAt: fromNow(-30 * DAY_IN_MS),
  };

  await db
    .insert(incubations)
    .values([
      toRow(1, incubating),
      toRow(2, incubating),
      toRow(3, readyToHatch),
      toRow(4, readyToHatch),
      toRow(5, readyToCatch),
      toRow(pickRandom(PURCHASED_INCUBATOR_INDEXES), completed),
    ]);
}

async function addItemsToInventory(db: SeedDatabase, userId: string) {
  const balls = await db.select({ id: pokeballs.id }).from(pokeballs);
  const evolution = await db
    .select({ id: evolutionItems.id })
    .from(evolutionItems);
  const tms = await db
    .select({ id: moves.id })
    .from(moves)
    .orderBy(asc(moves.name))
    .limit(TM_COUNT);
  const boostStoneId = await getSpecialItemId(db, 'boost-stone');
  const xpShareId = await getSpecialItemId(db, 'xp-share');

  const toRow = (
    itemType: InventoryItemType,
    itemId: string,
    quantity: number,
  ): NewInventoryItem => ({ userId, itemType, itemId, quantity });

  await db
    .insert(inventoryItems)
    .values([
      ...balls.map(({ id }) => toRow(InventoryItemType.Pokeball, id, 10)),
      ...evolution.map(({ id }) =>
        toRow(InventoryItemType.EvolutionItem, id, 2),
      ),
      ...tms.map(({ id }) => toRow(InventoryItemType.Tm, id, 1)),
      toRow(InventoryItemType.SpecialItem, boostStoneId, 1000),
      toRow(InventoryItemType.SpecialItem, xpShareId, 1),
    ]);
}

async function getSpecialItemId(db: SeedDatabase, slug: string) {
  const [item] = await db
    .select({ id: specialItems.id })
    .from(specialItems)
    .where(eq(specialItems.slug, slug));

  if (!item) throw new Error(`Special item [${slug}] does not exist.`);

  return item.id;
}

const rollShiny = () => randomInt(100) < SHINY_PERCENTAGE;

const fromNow = (milliseconds: number) => new Date(Date.now() + milliseconds);

function pickRandom<T>(items: T[]): T {
  return items[randomInt(items.length)];
}

function pickRandomSpecies(allSpecies: SeedSpecies[], amount: number) {
  const picked = new Set<SeedSpecies>();

  while (picked.size < Math.min(amount, allSpecies.length)) {
    picked.add(pickRandom(allSpecies));
  }

  return [...picked];
}

function* inBatches<T>(rows: T[]) {
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    yield rows.slice(i, i + BATCH_SIZE);
  }
}
