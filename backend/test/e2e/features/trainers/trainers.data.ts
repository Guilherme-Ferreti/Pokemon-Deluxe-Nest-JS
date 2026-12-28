import { inArray } from 'drizzle-orm';
import { PokemonGender } from '../../../../src/common/types/pokemon-gender.enum.js';
import { TrainerRole } from '../../../../src/common/types/trainer-role.enum.js';
import { trainerPokemonMoves } from '../../../../src/database/schemas/trainer-pokemon-moves.schema.js';
import {
  type NewTrainerPokemon,
  trainerPokemon,
} from '../../../../src/database/schemas/trainer-pokemon.schema.js';
import {
  type NewTrainer,
  trainers,
} from '../../../../src/database/schemas/trainers.schema.js';
import type { Database } from '../../../../src/database/types.js';
import type { insertBattleData } from '../battle/battle.data.js';

type BattleData = Awaited<ReturnType<typeof insertBattleData>>;

/** Adds trainers with a team of Wildmon, one for each level. */
export function trainerData(db: Database, data: BattleData) {
  const trainerIds: string[] = [];

  return {
    trainerIds,
    addTrainer: async (
      name: string,
      levels: number[],
      attributes: Partial<NewTrainer> = {},
      member: Partial<NewTrainerPokemon> = {},
    ) => {
      const [{ id }] = await db
        .insert(trainers)
        .values({
          slug: `e2e-${name.toLowerCase()}`,
          name,
          trainerClass: 'Hiker',
          role: TrainerRole.Trainer,
          payout: 1000,
          ...attributes,
        })
        .returning({ id: trainers.id });

      trainerIds.push(id);

      if (levels.length === 0) return id;

      const team = await db
        .insert(trainerPokemon)
        .values(
          levels.map((level, index) => ({
            trainerId: id,
            speciesId: data.wildmon.id,
            level,
            gender: PokemonGender.Male,
            position: index + 1,
            ...member,
          })),
        )
        .returning({ id: trainerPokemon.id });

      await db.insert(trainerPokemonMoves).values(
        team.flatMap(({ id: trainerPokemonId }) => [
          { trainerPokemonId, moveId: data.waveIds[4], slot: 1 },
          { trainerPokemonId, moveId: data.tapId, slot: 2 },
        ]),
      );

      return id;
    },
    deleteTrainers: () =>
      db.delete(trainers).where(inArray(trainers.id, trainerIds)),
  };
}
