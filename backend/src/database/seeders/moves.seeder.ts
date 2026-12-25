import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Ailment } from '../../common/types/ailment.enum.js';
import type { Generation } from '../../common/types/generation.enum.js';
import type { MoveCategory } from '../../common/types/move-category.enum.js';
import type { MoveDamageClass } from '../../common/types/move-damage-class.enum.js';
import type { PokemonType } from '../../common/types/pokemon-type.enum.js';
import { moves, NewMove } from '../schemas/moves.schema.js';
import { DATA_DIR, type SeedDatabase } from './seeder.types.js';

interface MoveJson {
  id: string;
  external_id: string;
  name: string;
  type: string;
  category: string;
  damage_class: string;
  power: number | null;
  accuracy: number;
  pp: number;
  ailment: string | null;
  ailment_chance: number | null;
  flinch_chance: number | null;
  min_hits: number | null;
  max_hits: number | null;
  is_z_move: boolean;
  is_dynamax_move: boolean;
  generation: number;
}

const BATCH_SIZE = 500;

export async function run(db: SeedDatabase) {
  const records = await getJsonRecords();

  const rows = records.map((record, index) => toRow(record, index + 1));

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    await db.insert(moves).values(rows.slice(i, i + BATCH_SIZE));
  }
}

async function getJsonRecords(): Promise<MoveJson[]> {
  const content = await readFile(join(DATA_DIR, 'moves.json'), 'utf8');

  return Object.values(JSON.parse(content) as Record<string, MoveJson>);
}

function toRow(record: MoveJson, tmNumber: number): NewMove {
  return {
    slug: record.id,
    name: record.name,
    type: record.type as PokemonType,
    category: record.category as MoveCategory,
    damageClass: record.damage_class as MoveDamageClass,
    power: record.power,
    accuracy: record.accuracy,
    pp: record.pp,
    ailment: record.ailment as Ailment | null,
    ailmentChance: record.ailment_chance,
    flinchChance: record.flinch_chance,
    minHits: record.min_hits,
    maxHits: record.max_hits,
    isZMove: record.is_z_move,
    isDynamaxMove: record.is_dynamax_move,
    generation: String(record.generation) as Generation,
    tmCode: `TM${String(tmNumber).padStart(3, '0')}`,
  };
}
