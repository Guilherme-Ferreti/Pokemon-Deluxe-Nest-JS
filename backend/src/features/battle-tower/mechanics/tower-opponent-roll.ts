import type { Random } from '../../../common/utils/random.js';
import type gameConfig from '../../../config/game.config.js';
import type { Species } from '../../../database/schemas/species.schema.js';
import type { describeFloor } from '../../battle/mechanics/tower-floor.js';
import { TRAINER_NAMES } from '../../battle/mechanics/trainer-names.js';
import { displayTrainerName } from '../../pokemon/mechanics/appearance.js';
import { rollGender } from '../../pokemon/mechanics/gender.js';

type TowerSpecies = Pick<Species, 'id' | 'name' | 'types' | 'genderRate'>;

export function rollTowerOpponent(
  towerSpecies: TowerSpecies[],
  {
    opponentTeamSize,
    opponentLevel,
    opponentBoost,
  }: ReturnType<typeof describeFloor>,
  { shinyChance }: ReturnType<typeof gameConfig>['pokemon'],
  random: Random,
) {
  if (towerSpecies.length === 0) {
    throw new Error('No species can battle in the Tower: seed the database.');
  }

  return {
    name: displayTrainerName({
      trainerClass: 'Tower Trainer',
      name: random.pick(TRAINER_NAMES),
    }),
    team: Array.from({ length: opponentTeamSize }, () => {
      const { genderRate, ...species } = random.pick(towerSpecies);

      return {
        species,
        level: opponentLevel,
        boost: opponentBoost,
        gender: rollGender(genderRate),
        isShiny: random.chance(shinyChance),
      };
    }),
  };
}
