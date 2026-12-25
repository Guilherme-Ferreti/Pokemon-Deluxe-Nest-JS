import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { PokemonGender } from '../../common/types/pokemon-gender.enum.js';
import { evolutionItems } from '../schemas/evolutions-items.schema.js';
import {
  NewSpeciesEvolution,
  speciesEvolutions,
} from '../schemas/species-evolutions.schema.js';
import { species } from '../schemas/species.schema.js';
import { DATA_DIR, type SeedDatabase } from './seeder.types.js';

interface SpeciesJson {
  id: string;
  evolutions: {
    evolves_into: string;
    item: string | null;
    min_level: number | null;
    gender: string | null;
  }[];
}

const BATCH_SIZE = 500;

export async function run(db: SeedDatabase) {
  const records = await getJsonRecords();
  const speciesIds = await getSpeciesIdsBySlug(db);
  const evolutionItemIds = await getEvolutionItemIdsBySlug(db);

  const rows = records.flatMap((record) =>
    toRows(record, speciesIds, evolutionItemIds),
  );

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    await db.insert(speciesEvolutions).values(rows.slice(i, i + BATCH_SIZE));
  }
}

async function getJsonRecords(): Promise<SpeciesJson[]> {
  const files = [
    'species/gen-I.json',
    'species/gen-II.json',
    'species/gen-III.json',
    'species/gen-IV.json',
    'species/gen-V.json',
    'species/gen-VI.json',
    'species/gen-VII.json',
    'species/gen-VIII.json',
    'species/gen-IX.json',
  ];

  return (await Promise.all(files.map(getJsonRecordsFromFile))).flat();
}

async function getJsonRecordsFromFile(file: string): Promise<SpeciesJson[]> {
  const content = await readFile(join(DATA_DIR, file), 'utf8');

  return Object.values(JSON.parse(content) as Record<string, SpeciesJson>);
}

async function getSpeciesIdsBySlug(
  db: SeedDatabase,
): Promise<Record<string, string>> {
  const rows = await db
    .select({ id: species.id, slug: species.slug })
    .from(species);

  return Object.fromEntries(rows.map(({ id, slug }) => [slug, id]));
}

async function getEvolutionItemIdsBySlug(
  db: SeedDatabase,
): Promise<Record<string, string>> {
  const rows = await db
    .select({ id: evolutionItems.id, slug: evolutionItems.slug })
    .from(evolutionItems);

  return Object.fromEntries(rows.map(({ id, slug }) => [slug, id]));
}

function toRows(
  record: SpeciesJson,
  speciesIds: Record<string, string>,
  evolutionItemIds: Record<string, string>,
): NewSpeciesEvolution[] {
  return record.evolutions.map((evolution) => ({
    fromSpeciesId: speciesIds[record.id] as string,
    intoSpeciesId: speciesIds[evolution.evolves_into] as string,
    evolutionItemId: evolution.item
      ? (evolutionItemIds[evolution.item] as string)
      : null,
    minLevel: evolution.min_level,
    gender: evolution.gender as PokemonGender | null,
  }));
}
