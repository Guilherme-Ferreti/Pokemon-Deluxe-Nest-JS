import z from 'zod';
import { CatchSource } from '../../../../common/types/catch-source.enum.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayName,
  displayPortrait,
} from '../../../pokemon/mechanics/appearance.js';

export const latestCaptureSchema = z
  .object({
    id: z.string(),
    level: z.number(),
    isShiny: z.boolean(),
    source: z.enum(CatchSource),
    createdAt: z.date(),
    user: z.object({ username: z.string() }),
    species: speciesSchema.pick({ name: true, portraits: true }),
  })
  .transform(({ id, level, isShiny, source, createdAt, user, species }) => ({
    id,
    level,
    source,
    capturedAt: createdAt,
    playerUsername: user.username,
    pokemonName: displayName(species.name, isShiny),
    portrait: displayPortrait(species.portraits, isShiny),
  }));
