import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { PokemonType } from '../../common/types/pokemon-type.enum.js';
import type { Region } from '../../common/types/region.enum.js';
import type { TrainerCategory } from '../../common/types/trainer-category.enum.js';
import type { TrainerRole } from '../../common/types/trainer-role.enum.js';
import { type NewTrainer, trainers } from '../schemas/trainers.schema.js';
import { DATA_DIR, type SeedDatabase } from './seeder.types.js';

interface TrainerJson {
  id: string;
  name: string;
  trainer_class: string;
  sprite: string | null;
  role: TrainerRole;
  category: TrainerCategory | null;
  region: Region | null;
  badge_name: string | null;
  gym_type: PokemonType | null;
  position: number;
  payout: number;
}

export async function run(db: SeedDatabase) {
  const records = await getJsonRecords();

  const rows = records.map((record) => toRow(record));

  await db.insert(trainers).values(rows);
}

async function getJsonRecords(): Promise<TrainerJson[]> {
  const content = await readFile(join(DATA_DIR, 'trainers.json'), 'utf8');

  return JSON.parse(content) as TrainerJson[];
}

function toRow(record: TrainerJson): NewTrainer {
  return {
    slug: record.id,
    name: record.name,
    trainerClass: record.trainer_class,
    sprite: record.sprite,
    role: record.role,
    category: record.category,
    region: record.region,
    badgeName: record.badge_name,
    gymType: record.gym_type,
    position: record.position,
    payout: record.payout,
  };
}
