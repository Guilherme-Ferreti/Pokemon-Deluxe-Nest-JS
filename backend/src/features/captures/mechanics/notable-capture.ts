import type { Capture } from '../../pokemon/events/capture.js';

export const isNotableCapture = (
  { level, isShiny, isLegendary }: Omit<Capture, 'speciesId'>,
  notableLevel: number,
) => isShiny || isLegendary || level >= notableLevel;
