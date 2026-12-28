import type gameConfig from '../../../config/game.config.js';

type TowerRules = Pick<
  ReturnType<typeof gameConfig>,
  'battleTower' | 'pokemon'
>;

export function describeFloor(
  floor: number,
  { battleTower, pokemon }: TowerRules,
) {
  const checkpointNumber = nextCheckpointNumber(floor, battleTower);
  const nextCheckpoint = checkpointFloor(checkpointNumber, battleTower);
  const isCheckpoint = floor === nextCheckpoint;
  const floorsPastMaxLevel = Math.max(0, floor - pokemon.maxLevel);

  return {
    isCheckpoint,
    nextCheckpoint,
    previousCheckpoint: checkpointFloor(checkpointNumber - 1, battleTower),
    opponentLevel: Math.min(floor, pokemon.maxLevel),
    opponentBoost: Math.min(
      Math.round(floorsPastMaxLevel / battleTower.floorsPerBoost),
      pokemon.maxBoost,
    ),
    opponentTeamSize: isCheckpoint
      ? battleTower.checkpointTeamSize
      : battleTower.teamSize,
    battlePoints:
      battleTower.pointsPerFloor +
      (isCheckpoint
        ? checkpointNumber * battleTower.pointsPerCheckpointNumber
        : 0),
    allowsLegendaries: floor > battleTower.legendariesAfterFloor,
  };
}

function nextCheckpointNumber(
  floor: number,
  battleTower: TowerRules['battleTower'],
) {
  let number = 1;

  while (checkpointFloor(number, battleTower) < floor) number++;

  return number;
}

const checkpointFloor = (
  number: number,
  { firstCheckpoint, checkpointGapStep }: TowerRules['battleTower'],
) => firstCheckpoint * number + (checkpointGapStep * number * (number - 1)) / 2;
