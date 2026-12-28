import { Region } from '../../../common/types/region.enum.js';
import { TrainerRole } from '../../../common/types/trainer-role.enum.js';
import type { Trainer } from '../../../database/schemas/trainers.schema.js';

export type RegionTrainer = Pick<
  Trainer,
  'region' | 'role' | 'name' | 'badgeName'
> & { isBeaten: boolean };

export function describeRegionProgress(trainers: RegionTrainer[]) {
  return Object.values(Region).map((region) => {
    const withRole = (role: TrainerRole) =>
      trainers.filter(
        (trainer) => trainer.region === region && trainer.role === role,
      );

    return {
      region,
      badges: withRole(TrainerRole.GymLeader).map((leader) => ({
        name: leader.badgeName ?? leader.name,
        isEarned: leader.isBeaten,
      })),
      hasBeatenEliteFour: areAllBeaten(withRole(TrainerRole.EliteFour)),
      isChampion: areAllBeaten(withRole(TrainerRole.Champion)),
    };
  });
}

const areAllBeaten = (trainers: RegionTrainer[]) =>
  trainers.length > 0 && trainers.every(({ isBeaten }) => isBeaten);
