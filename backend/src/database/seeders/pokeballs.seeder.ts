import { join } from 'node:path';
import { DATA_DIR, SeedDatabase } from './seeder.types.js';
import { readFile } from 'node:fs/promises';
import { NewPokeball, pokeballs } from '../schemas/pokeballs.schema.js';
import { PokeballType } from '../../common/types/pokeball-type.enum.js';

interface PokeballJson {
  id: string;
  external_id: string;
  name: string;
  sprite: string | null;
  description: string;
  type: string;
  catch_rate: number;
  price: number | null;
}

export async function run(db: SeedDatabase) {
  const records = await getJsonRecords();

  const rows = records.map((record) => toRow(record));

  await db.insert(pokeballs).values(rows);
}

async function getJsonRecords(): Promise<PokeballJson[]> {
  const content = await readFile(join(DATA_DIR, 'pokeballs.json'), 'utf8');

  return Object.values(JSON.parse(content) as PokeballJson[]);
}

function toRow(record: PokeballJson): NewPokeball {
  return {
    slug: record.id,
    name: record.name,
    sprite: record.sprite,
    description: record.description,
    type: record.type as PokeballType,
    catchRateMultiplier: record.catch_rate,
    price: record.price,
  };
}
