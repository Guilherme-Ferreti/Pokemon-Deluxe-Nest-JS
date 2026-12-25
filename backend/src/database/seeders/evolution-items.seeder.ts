import { join } from 'node:path';
import { DATA_DIR, SeedDatabase } from './seeder.types.js';
import { readFile } from 'node:fs/promises';
import {
  evolutionItems,
  NewEvolutionItem,
} from '../schemas/evolutions-items.schema.js';

interface EvolutionItemJson {
  id: string;
  external_id: string;
  name: string;
  sprite: string | null;
  description: string;
  price: number | null;
}

export async function run(db: SeedDatabase) {
  const records = await getJsonRecords();

  const rows = records.map((record) => toRow(record));

  await db.insert(evolutionItems).values(rows);
}

async function getJsonRecords(): Promise<EvolutionItemJson[]> {
  const content = await readFile(
    join(DATA_DIR, 'evolution-items.json'),
    'utf8',
  );

  return Object.values(JSON.parse(content) as EvolutionItemJson[]);
}

function toRow(record: EvolutionItemJson): NewEvolutionItem {
  return {
    slug: record.id,
    name: record.name,
    sprite: record.sprite,
    description: record.description,
    price: record.price,
  };
}
