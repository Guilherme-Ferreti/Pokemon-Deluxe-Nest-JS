import { createSelectSchema } from 'drizzle-orm/zod';
import z from 'zod';
import { Region } from '../../../../common/types/region.enum.js';
import { trainers } from '../../../../database/schemas/trainers.schema.js';
import { displayTrainerName } from '../../../pokemon/mechanics/appearance.js';

const memberSchema = createSelectSchema(trainers)
  .pick({ id: true, name: true, trainerClass: true, sprite: true, role: true })
  .transform(({ trainerClass, ...rest }) => ({
    ...rest,
    fullName: displayTrainerName({ name: rest.name, trainerClass }),
  }));

export const getRegionResponseSchema = z.object({
  region: z.enum(Region),
  members: z.array(memberSchema),
  isChampionBeaten: z.boolean(),
  championPrize: z.number(),
  /** The player's only active run, which can be in another region. */
  activeRun: z.object({ region: z.enum(Region), stage: z.number() }).nullable(),
});
