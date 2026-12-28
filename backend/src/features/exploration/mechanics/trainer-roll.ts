import type { EncounterTrainer } from '../../../common/types/encounter-trainer.js';
import type { Random } from '../../../common/utils/random.js';
import type gameConfig from '../../../config/game.config.js';
import { average, floorMoney } from '../../battle/mechanics/trainer-payout.js';
import { displayTrainerName } from '../../pokemon/mechanics/appearance.js';
import { type AreaSpecies, rollEncounter } from './encounter-roll.js';

const TRAINER_CLASSES = [
  'Youngster',
  'Lass',
  'Bug Catcher',
  'Picnicker',
  'Camper',
  'Hiker',
  'Fisher',
  'Swimmer',
  'Black Belt',
  'Battle Girl',
  'Psychic',
  'Ace Trainer',
];

const TRAINER_NAMES = [
  'Sam',
  'Alex',
  'Robin',
  'Jamie',
  'Taylor',
  'Casey',
  'Morgan',
  'Riley',
  'Jordan',
  'Avery',
  'Quinn',
  'Rowan',
  'Sky',
  'Drew',
  'Kai',
  'Noa',
];

export function rollTrainer(
  areaSpecies: AreaSpecies[],
  config: ReturnType<typeof gameConfig>,
  random: Random,
): EncounterTrainer {
  const { trainerMinTeamSize, trainerMaxTeamSize } = config.exploration;

  const team = Array.from(
    { length: random.integer(trainerMinTeamSize, trainerMaxTeamSize) },
    () => rollEncounter(areaSpecies, config, random),
  );

  return {
    name: displayTrainerName({
      trainerClass: random.pick(TRAINER_CLASSES),
      name: random.pick(TRAINER_NAMES),
    }),
    payout: floorMoney(
      config.trainers.explorePayoutPerLevel *
        average(team.map(({ level }) => level)),
    ),
    team,
  };
}
