import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { SpecialItemCategory } from '../../common/types/special-item-category.enum.js';
import {
  NewSpecialItem,
  specialItems,
} from '../schemas/special-items.schema.js';
import { DATA_DIR, type SeedDatabase } from './seeder.types.js';

interface SpecialItemJson {
  id: string;
  name: string;
  sprite: string | null;
  description: string;
  category: SpecialItemCategory;
}

export async function run(db: SeedDatabase) {
  const records = await getJsonRecords();

  const rows = records.map((record) => toRow(record));

  await db.insert(specialItems).values(rows);
}

async function getJsonRecords(): Promise<SpecialItemJson[]> {
  const content = await readFile(join(DATA_DIR, 'special-items.json'), 'utf8');

  return JSON.parse(content) as SpecialItemJson[];
}

function toRow(record: SpecialItemJson): NewSpecialItem {
  return {
    slug: record.id,
    name: record.name,
    sprite: record.sprite,
    description: record.description,
    category: record.category,
  };
}
