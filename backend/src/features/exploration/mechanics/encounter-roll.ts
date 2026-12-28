import { SpeciesTrait } from '../../../common/types/species-trait.enum.js';
import type { Random } from '../../../common/utils/random.js';
import type gameConfig from '../../../config/game.config.js';
import type { Species } from '../../../database/schemas/species.schema.js';
import { rollGender } from '../../pokemon/mechanics/gender.js';

export type AreaSpecies = Pick<
  Species,
  | 'id'
  | 'traits'
  | 'genderRate'
  | 'evolutionStage'
  | 'wildMinLevel'
  | 'wildMaxLevel'
>;

type EncounterRules = Pick<
  ReturnType<typeof gameConfig>,
  'exploration' | 'pokemon'
>;

export function rollEncounter(
  areaSpecies: AreaSpecies[],
  { exploration, pokemon }: EncounterRules,
  random: Random,
) {
  const { id, genderRate, wildMinLevel, wildMaxLevel } = rollSpecies(
    areaSpecies,
    exploration,
    random,
  );

  if (wildMinLevel === null || wildMaxLevel === null) {
    throw new Error(`Species ${id} has no wild levels.`);
  }

  return {
    speciesId: id,
    level: random.integer(wildMinLevel, wildMaxLevel),
    gender: rollGender(genderRate),
    isShiny: random.chance(pokemon.shinyChance),
  };
}

function rollSpecies(
  areaSpecies: AreaSpecies[],
  { legendaryChance, stageWeights }: EncounterRules['exploration'],
  random: Random,
): AreaSpecies {
  if (areaSpecies.length === 0) {
    throw new Error('No species lives in the area: seed the database.');
  }

  const legendary = areaSpecies.filter(isLegendaryOrMythical);
  const regular = areaSpecies.filter((one) => !isLegendaryOrMythical(one));

  if (
    legendary.length > 0 &&
    (regular.length === 0 || random.chance(legendaryChance))
  ) {
    return random.pick(legendary);
  }

  return random.pick(speciesAtStage(regular, rollStage(stageWeights, random)));
}

const isLegendaryOrMythical = ({ traits }: Pick<Species, 'traits'>) =>
  traits.includes(SpeciesTrait.Legendary) ||
  traits.includes(SpeciesTrait.Mythical);

function rollStage(weights: Record<number, number>, random: Random): number {
  const stages = Object.entries(weights);
  const total = stages.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = random.integer(1, total);

  for (const [stage, weight] of stages) {
    roll -= weight;

    if (roll <= 0) return Number(stage);
  }

  return 1;
}

/** An area without species at the stage gives those of the closest lower one. */
function speciesAtStage(regular: AreaSpecies[], rolledStage: number) {
  for (let stage = rolledStage; stage >= 1; stage--) {
    const found = regular.filter(
      ({ evolutionStage }) => evolutionStage === stage,
    );

    if (found.length > 0) return found;
  }

  return regular;
}
