import type { Move } from '../../../database/schemas/moves.schema.js';

/** Z-Moves and Dynamax moves can only be taught at the max level. */
export const isTmLevelTooLow = (
  { isZMove, isDynamaxMove }: Pick<Move, 'isZMove' | 'isDynamaxMove'>,
  level: number,
  maxLevel: number,
) => (isZMove || isDynamaxMove) && level < maxLevel;
