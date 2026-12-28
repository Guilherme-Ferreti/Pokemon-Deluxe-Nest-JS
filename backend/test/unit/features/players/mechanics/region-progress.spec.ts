import { describe, expect, it } from 'vitest';
import { Region } from '../../../../../src/common/types/region.enum.js';
import { TrainerRole } from '../../../../../src/common/types/trainer-role.enum.js';
import {
  describeRegionProgress,
  type RegionTrainer,
} from '../../../../../src/features/players/mechanics/region-progress.js';

const trainer = (
  role: TrainerRole,
  attributes: Partial<RegionTrainer> = {},
): RegionTrainer => ({
  region: Region.Kanto,
  role,
  name: 'Someone',
  badgeName: null,
  isBeaten: false,
  ...attributes,
});

const progressIn = (region: Region, trainers: RegionTrainer[]) =>
  describeRegionProgress(trainers).find((row) => row.region === region);

describe('describeRegionProgress', () => {
  it('describes every region, even those without trainers', () => {
    const progress = describeRegionProgress([]);

    expect(progress.map(({ region }) => region)).toEqual(Object.values(Region));
    expect(progress[0]).toEqual({
      region: Region.Kanto,
      badges: [],
      hasBeatenEliteFour: false,
      isChampion: false,
    });
  });

  it('marks the badges that were earned, by region', () => {
    const trainers = [
      trainer(TrainerRole.GymLeader, {
        badgeName: 'Boulder Badge',
        isBeaten: true,
      }),
      trainer(TrainerRole.GymLeader, { name: 'Misty' }),
      trainer(TrainerRole.GymLeader, {
        region: Region.Johto,
        badgeName: 'Zephyr Badge',
      }),
    ];

    expect(progressIn(Region.Kanto, trainers)?.badges).toEqual([
      { name: 'Boulder Badge', isEarned: true },
      { name: 'Misty', isEarned: false },
    ]);
    expect(progressIn(Region.Johto, trainers)?.badges).toEqual([
      { name: 'Zephyr Badge', isEarned: false },
    ]);
  });

  it('needs every Elite Four member beaten', () => {
    const beaten = trainer(TrainerRole.EliteFour, { isBeaten: true });
    const unbeaten = trainer(TrainerRole.EliteFour);

    expect(
      progressIn(Region.Kanto, [beaten, unbeaten])?.hasBeatenEliteFour,
    ).toBe(false);
    expect(progressIn(Region.Kanto, [beaten, beaten])?.hasBeatenEliteFour).toBe(
      true,
    );
  });

  it('makes who beat the champion a champion', () => {
    const progress = progressIn(Region.Kanto, [
      trainer(TrainerRole.EliteFour),
      trainer(TrainerRole.Champion, { isBeaten: true }),
    ]);

    expect(progress).toMatchObject({
      hasBeatenEliteFour: false,
      isChampion: true,
    });
  });
});
