import { asc, eq, isNotNull } from 'drizzle-orm';
import { randomInt } from 'node:crypto';
import gameConfig from '../../config/game.config.js';
import { trainerVictories } from '../schemas/trainer-victories.schema.js';
import { trainers } from '../schemas/trainers.schema.js';
import { users } from '../schemas/users.schema.js';
import type { SeedDatabase } from './seeder.types.js';

const MAX_WINS_PER_TRAINER = 3;

const { topFloor } = gameConfig().battleTower;

export async function run(db: SeedDatabase) {
  const players = await db.select({ id: users.id }).from(users);
  const trainerIds = await listRegionTrainerIds(db);

  for (const { id } of players) {
    await addVictories(
      db,
      id,
      trainerIds.slice(0, randomInt(trainerIds.length + 1)),
    );
    await db
      .update(users)
      .set({ bestTowerFloor: randomInt(topFloor + 1) })
      .where(eq(users.id, id));
  }
}

async function listRegionTrainerIds(db: SeedDatabase) {
  const rows = await db
    .select({ id: trainers.id })
    .from(trainers)
    .where(isNotNull(trainers.region))
    .orderBy(asc(trainers.region), asc(trainers.role), asc(trainers.position));

  return rows.map(({ id }) => id);
}

async function addVictories(
  db: SeedDatabase,
  userId: string,
  trainerIds: string[],
) {
  if (trainerIds.length === 0) return;

  await db.insert(trainerVictories).values(
    trainerIds.map((trainerId) => ({
      userId,
      trainerId,
      wins: randomInt(1, MAX_WINS_PER_TRAINER + 1),
      firstWonAt: new Date(),
    })),
  );
}
