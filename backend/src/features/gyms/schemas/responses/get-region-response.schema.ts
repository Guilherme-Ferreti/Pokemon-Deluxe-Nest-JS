import { createSelectSchema } from 'drizzle-orm/zod';
import z from 'zod';
import { Region } from '../../../../common/types/region.enum.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import { trainerPokemon } from '../../../../database/schemas/trainer-pokemon.schema.js';
import { trainers } from '../../../../database/schemas/trainers.schema.js';
import {
  displayName,
  displayPortrait,
  displayTrainerName,
} from '../../../pokemon/mechanics/appearance.js';

const shownSpeciesSchema = speciesSchema.pick({ name: true, portraits: true });

const teamMemberSchema = createSelectSchema(trainerPokemon)
  .pick({ id: true, level: true, isShiny: true })
  .extend({ species: shownSpeciesSchema })
  .transform(({ species, ...rest }) => ({
    ...rest,
    name: displayName(species.name, rest.isShiny),
    portrait: displayPortrait(species.portraits, rest.isShiny),
  }));

const partyMemberSchema = createSelectSchema(pokemon)
  .pick({ id: true, gender: true, level: true, isShiny: true })
  .extend({ species: shownSpeciesSchema })
  .transform(({ species, ...rest }) => ({
    ...rest,
    name: displayName(species.name, rest.isShiny),
    portrait: displayPortrait(species.portraits, rest.isShiny),
  }));

const gymSchema = createSelectSchema(trainers)
  .pick({
    id: true,
    name: true,
    trainerClass: true,
    sprite: true,
    badgeName: true,
    gymType: true,
    position: true,
    payout: true,
  })
  .extend({ team: z.array(teamMemberSchema), isWon: z.boolean() })
  .transform(({ trainerClass, ...rest }) => ({
    ...rest,
    fullName: displayTrainerName({ name: rest.name, trainerClass }),
  }));

const eliteFourMemberSchema = createSelectSchema(trainers)
  .pick({ id: true, name: true, trainerClass: true, sprite: true, role: true })
  .transform(({ trainerClass, ...rest }) => ({
    ...rest,
    fullName: displayTrainerName({ name: rest.name, trainerClass }),
  }));

export const getRegionResponseSchema = z.object({
  region: z.enum(Region),
  gyms: z.array(gymSchema),
  eliteFour: z.object({
    members: z.array(eliteFourMemberSchema),
    isChampionBeaten: z.boolean(),
    championPrize: z.number(),
    activeRun: z
      .object({ region: z.enum(Region), stage: z.number() })
      .nullable(),
  }),
  party: z.array(partyMemberSchema),
  isBattleOngoing: z.boolean(),
});
