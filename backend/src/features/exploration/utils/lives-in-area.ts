import { and, arrayOverlaps, isNotNull } from 'drizzle-orm';
import type { Area } from '../../../common/types/area.enum.js';
import { species } from '../../../database/schemas/species.schema.js';
import { AREA_TYPES } from '../mechanics/area-types.js';

export const livesInArea = (area: Area) =>
  and(
    arrayOverlaps(species.types, AREA_TYPES[area]),
    isNotNull(species.wildMinLevel),
  );
