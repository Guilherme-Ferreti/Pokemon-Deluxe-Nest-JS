import z from 'zod';
import { combatantSchema } from '../../../../common/schemas/battle-state.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayName,
  displayPortrait,
} from '../../../pokemon/mechanics/appearance.js';

const { gender, isShiny, level, boost, currentHp, maxHp } =
  combatantSchema.shape;

const teamMemberSchema = z.object({
  pokemonId: z.string(),
  gender,
  isShiny,
  species: speciesSchema.pick({ name: true, portraits: true }),
});

const displayMember = <T extends z.infer<typeof teamMemberSchema>>({
  isShiny,
  species,
  ...rest
}: T) => ({
  ...rest,
  name: displayName(species.name, isShiny),
  portrait: displayPortrait(species.portraits, isShiny),
});

export const getTowerResponseSchema = z.object({
  bestTowerFloor: z.number(),
  battlePoints: z.number(),
  topFloor: z.number(),
  teamSize: z.number(),
  boxPickerSize: z.number(),
  isBattleOngoing: z.boolean(),
  activeRun: z
    .object({
      floor: z.number(),
      floorsClimbed: z.number(),
      battlePointsEarned: z.number(),
      previousCheckpoint: z.number(),
      nextCheckpoint: z.number(),
      isCheckpointReached: z.boolean(),
      opponentLevel: z.number(),
      opponentBoost: z.number(),
      opponentTeamSize: z.number(),
      isInBattle: z.boolean(),
      team: z.array(
        teamMemberSchema
          .extend({ level, boost, currentHp, maxHp })
          .transform(displayMember),
      ),
    })
    .nullable(),
  endedRun: z
    .object({
      floorsClimbed: z.number(),
      battlePointsEarned: z.number(),
      isNewBest: z.boolean(),
      team: z.array(
        teamMemberSchema
          .extend({
            payment: z
              .object({
                earnedExperience: z.number(),
                levelBefore: z.number(),
                levelAfter: z.number(),
                isAtMaxLevel: z.boolean(),
              })
              .nullable(),
          })
          .transform(displayMember),
      ),
    })
    .nullable(),
});
