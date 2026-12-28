import { describe, expect, it } from 'vitest';
import gameConfig from '../../../../../src/config/game.config.js';
import { describeFloor } from '../../../../../src/features/battle/mechanics/tower-floor.js';

const describeAt = (floor: number) => describeFloor(floor, gameConfig());

describe('describeFloor', () => {
  it('has checkpoints with each gap 5 floors longer', () => {
    const floors = Array.from({ length: 100 }, (_, index) => index + 1);

    expect(floors.filter((floor) => describeAt(floor).isCheckpoint)).toEqual([
      10, 25, 45, 70, 100,
    ]);
  });

  it.each([
    [1, 0, 10],
    [10, 0, 10],
    [11, 10, 25],
    [45, 25, 45],
    [46, 45, 70],
  ])('knows the checkpoints around floor %i', (floor, previous, next) => {
    expect(describeAt(floor)).toMatchObject({
      previousCheckpoint: previous,
      nextCheckpoint: next,
    });
  });

  it.each([
    [1, 1, 0],
    [100, 100, 0],
    [101, 100, 0],
    [550, 100, 50],
    [1000, 100, 100],
  ])(
    'raises the opponents at floor %i to level %i, +%i',
    (floor, opponentLevel, opponentBoost) => {
      expect(describeAt(floor)).toMatchObject({ opponentLevel, opponentBoost });
    },
  );

  it('never boosts the opponents past the max', () => {
    const { battleTower, pokemon } = gameConfig();

    expect(
      describeFloor(1000, {
        battleTower: { ...battleTower, floorsPerBoost: 1 },
        pokemon,
      }).opponentBoost,
    ).toBe(100);
  });

  it.each([
    [9, 3, 1],
    [10, 6, 6],
    [25, 6, 11],
    [38, 3, 1],
    [100, 6, 26],
  ])(
    'has %i as a floor with %i opponents and %i Battle Points',
    (floor, opponentTeamSize, battlePoints) => {
      expect(describeAt(floor)).toMatchObject({
        opponentTeamSize,
        battlePoints,
      });
    },
  );

  it('has legendaries only after floor 50', () => {
    expect(describeAt(50).allowsLegendaries).toBe(false);
    expect(describeAt(51).allowsLegendaries).toBe(true);
  });
});
