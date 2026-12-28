import type { Incubation } from '../../../database/schemas/incubations.schema.js';

export enum IncubatorStatus {
  NotPurchased = 'not-purchased',
  Idle = 'idle',
  Incubating = 'incubating',
  ReadyToHatch = 'ready-to-hatch',
  ReadyToCatch = 'ready-to-catch',
}

export function incubatorStatus(
  isPurchased: boolean,
  activeIncubation?: Pick<Incubation, 'readyToHatchAt' | 'hatchedAt'>,
): IncubatorStatus {
  if (!isPurchased) return IncubatorStatus.NotPurchased;
  if (!activeIncubation) return IncubatorStatus.Idle;
  if (activeIncubation.hatchedAt) return IncubatorStatus.ReadyToCatch;

  return activeIncubation.readyToHatchAt <= new Date()
    ? IncubatorStatus.ReadyToHatch
    : IncubatorStatus.Incubating;
}
