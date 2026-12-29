import { createSelectSchema } from 'drizzle-orm/zod';
import z from 'zod';
import { trainerPokemon } from '../../../../database/schemas/trainer-pokemon.schema.js';
import { trainers } from '../../../../database/schemas/trainers.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayLevelRange,
  displayName,
  displayPortrait,
  displayTrainerName,
} from '../../../pokemon/mechanics/appearance.js';

const teamMemberSchema = createSelectSchema(trainerPokemon)
  .pick({ id: true, level: true, isShiny: true })
  .extend({
    species: speciesSchema.pick({ name: true, types: true, portraits: true }),
  })
  .transform(({ species, ...rest }) => ({
    ...rest,
    name: displayName(species.name, rest.isShiny),
    portrait: displayPortrait(species.portraits, rest.isShiny),
    types: species.types,
  }));

const trainerSchema = createSelectSchema(trainers)
  .pick({
    id: true,
    slug: true,
    name: true,
    trainerClass: true,
    sprite: true,
    category: true,
    payout: true,
  })
  .extend({ estimatedPayout: z.number(), team: z.array(teamMemberSchema) })
  .transform(({ name, trainerClass, team, ...rest }) => ({
    ...rest,
    name: displayTrainerName({ name, trainerClass }),
    levelRange: displayLevelRange(team),
    types: [...new Set(team.flatMap(({ types }) => types))],
    hasShiny: team.some(({ isShiny }) => isShiny),
    team,
  }));

export const listTrainersResponseSchema = z.object({
  trainers: z.array(trainerSchema),
  isBattleOngoing: z.boolean(),
});
