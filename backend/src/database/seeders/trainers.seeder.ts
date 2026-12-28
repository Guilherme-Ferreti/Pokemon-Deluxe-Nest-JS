import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { PokemonGender } from '../../common/types/pokemon-gender.enum.js';
import type { PokemonType } from '../../common/types/pokemon-type.enum.js';
import type { Region } from '../../common/types/region.enum.js';
import type { TrainerCategory } from '../../common/types/trainer-category.enum.js';
import type { TrainerRole } from '../../common/types/trainer-role.enum.js';
import { trainerPokemonMoves } from '../schemas/trainer-pokemon-moves.schema.js';
import {
  type NewTrainerPokemon,
  trainerPokemon,
} from '../schemas/trainer-pokemon.schema.js';
import { type NewTrainer, trainers } from '../schemas/trainers.schema.js';
import {
  getRegularMoveIdsBySlug,
  getSpeciesIdsBySlug,
} from './seeder.helpers.js';
import { DATA_DIR, type SeedDatabase } from './seeder.types.js';

interface TrainerPokemonJson {
  species: string;
  level: number;
  boost: number;
  is_shiny: boolean;
  gender: PokemonGender;
  moves: string[];
}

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
  team: TrainerPokemonJson[];
}

export async function run(db: SeedDatabase) {
  const records = await getJsonRecords();
  const speciesIds = await getSpeciesIdsBySlug(db);
  const moveIds = await getRegularMoveIdsBySlug(db);

  for (const { team, ...record } of records) {
    const [{ id: trainerId }] = await db
      .insert(trainers)
      .values(toRow(record))
      .returning({ id: trainers.id });

    const members = await db
      .insert(trainerPokemon)
      .values(
        team.map((member, index) => ({
          ...toMemberRow(member),
          trainerId,
          speciesId: findId(speciesIds, member.species, record.id),
          position: index + 1,
        })),
      )
      .returning({ id: trainerPokemon.id, position: trainerPokemon.position });

    await db.insert(trainerPokemonMoves).values(
      members.flatMap(({ id, position }) =>
        team[position - 1].moves.map((moveSlug, index) => ({
          trainerPokemonId: id,
          moveId: findId(moveIds, moveSlug, record.id),
          slot: index + 1,
        })),
      ),
    );
  }
}

async function getJsonRecords(): Promise<TrainerJson[]> {
  const content = await readFile(join(DATA_DIR, 'trainers.json'), 'utf8');

  return JSON.parse(content) as TrainerJson[];
}

function toRow(record: Omit<TrainerJson, 'team'>): NewTrainer {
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

function toMemberRow(
  member: TrainerPokemonJson,
): Pick<NewTrainerPokemon, 'level' | 'boost' | 'isShiny' | 'gender'> {
  return {
    level: member.level,
    boost: member.boost,
    isShiny: member.is_shiny,
    gender: member.gender,
  };
}

function findId(ids: Map<string, string>, slug: string, trainerSlug: string) {
  const id = ids.get(slug);

  if (!id) {
    throw new Error(
      `[${slug}] of trainer [${trainerSlug}] does not exist, or is a Z-Move or Dynamax move.`,
    );
  }

  return id;
}
