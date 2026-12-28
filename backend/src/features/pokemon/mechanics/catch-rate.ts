import type { Species } from '../../../database/schemas/species.schema.js';

const MAX_CATCH_RATE = 255;

export const catchRatePercentage = (catchRate: number) =>
  (catchRate / MAX_CATCH_RATE) * 100;

export function wildCatchRatePercentage({
  catchRate,
  wildMinLevel,
}: Pick<Species, 'catchRate' | 'wildMinLevel'>): number | null {
  if (catchRate === null || wildMinLevel === null) return null;

  return Math.round(catchRatePercentage(catchRate) * 100) / 100;
}
