import { paginated } from '../../../../common/schemas/paginated.schema.js';
import { moveSchema } from '../../../../database/schemas/moves.schema.js';

export const listMovesResponseSchema = paginated(
  moveSchema.pick({
    id: true,
    name: true,
    type: true,
    category: true,
    power: true,
    accuracy: true,
    ailment: true,
    ailmentChance: true,
    flinchChance: true,
    isZMove: true,
    isDynamaxMove: true,
  }),
);
