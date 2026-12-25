import { and, eq } from 'drizzle-orm';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { moves } from '../schemas/moves.schema.js';
import {
  NewSpeciesBaseMove,
  speciesBaseMoves,
} from '../schemas/species-base-moves.schema.js';
import { species } from '../schemas/species.schema.js';
import { DATA_DIR, type SeedDatabase } from './seeder.types.js';

type BaseMovesJson = Record<string, string[]>;

const BATCH_SIZE = 1000;
const BASE_MOVES_PER_SPECIES = 4;

export async function run(db: SeedDatabase) {
  const baseMoves = await getJsonRecords();
  const speciesIds = await getSpeciesIdsBySlug(db);
  const moveIds = await getRegularMoveIdsBySlug(db);

  ensureEverySpeciesHasEnoughDifferentMoves(baseMoves, speciesIds);

  const rows = Object.entries(baseMoves).flatMap(([speciesSlug, moveSlugs]) =>
    toRows(speciesSlug, moveSlugs, speciesIds, moveIds),
  );

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    await db.insert(speciesBaseMoves).values(rows.slice(i, i + BATCH_SIZE));
  }
}

async function getJsonRecords(): Promise<BaseMovesJson> {
  const content = await readFile(
    join(DATA_DIR, 'species-base-moves.json'),
    'utf8',
  );

  return JSON.parse(content) as BaseMovesJson;
}

async function getSpeciesIdsBySlug(
  db: SeedDatabase,
): Promise<Map<string, string>> {
  const rows = await db
    .select({ id: species.id, slug: species.slug })
    .from(species);

  return new Map(rows.map(({ id, slug }) => [slug, id]));
}

async function getRegularMoveIdsBySlug(
  db: SeedDatabase,
): Promise<Map<string, string>> {
  const rows = await db
    .select({ id: moves.id, slug: moves.slug })
    .from(moves)
    .where(and(eq(moves.isZMove, false), eq(moves.isDynamaxMove, false)));

  return new Map(rows.map(({ id, slug }) => [slug, id]));
}

function ensureEverySpeciesHasEnoughDifferentMoves(
  baseMoves: BaseMovesJson,
  speciesIds: Map<string, string>,
) {
  for (const speciesSlug of speciesIds.keys()) {
    const moveSlugs = baseMoves[speciesSlug] ?? [];

    if (
      moveSlugs.length !== BASE_MOVES_PER_SPECIES ||
      new Set(moveSlugs).size !== BASE_MOVES_PER_SPECIES
    ) {
      throw new Error(
        `Species [${speciesSlug}] must have exactly ${BASE_MOVES_PER_SPECIES} different base moves, given: [${moveSlugs.join(', ')}].`,
      );
    }
  }
}

function toRows(
  speciesSlug: string,
  moveSlugs: string[],
  speciesIds: Map<string, string>,
  moveIds: Map<string, string>,
): NewSpeciesBaseMove[] {
  const speciesId = speciesIds.get(speciesSlug);

  if (!speciesId) {
    throw new Error(
      `Species [${speciesSlug}] has base moves but does not exist.`,
    );
  }

  return moveSlugs.map((moveSlug) => {
    const moveId = moveIds.get(moveSlug);

    if (!moveId) {
      throw new Error(
        `Move [${moveSlug}] of species [${speciesSlug}] does not exist or is a Z-Move or Dynamax move.`,
      );
    }

    return { speciesId, moveId };
  });
}
