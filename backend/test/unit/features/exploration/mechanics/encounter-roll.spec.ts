import { describe, expect, it } from 'vitest';
import { GenderRate } from '../../../../../src/common/types/gender-rate.enum.js';
import { PokemonGender } from '../../../../../src/common/types/pokemon-gender.enum.js';
import { SpeciesTrait } from '../../../../../src/common/types/species-trait.enum.js';
import type { Random } from '../../../../../src/common/utils/random.js';
import gameConfig from '../../../../../src/config/game.config.js';
import {
  type AreaSpecies,
  rollEncounter,
} from '../../../../../src/features/exploration/mechanics/encounter-roll.js';

const config = gameConfig();
const { legendaryChance } = config.exploration;

const build = (
  id: string,
  evolutionStage = 1,
  traits: SpeciesTrait[] = [],
): AreaSpecies => ({
  id,
  evolutionStage,
  traits,
  genderRate: GenderRate.OnlyFemale,
  wildMinLevel: 10,
  wildMaxLevel: 20,
});

/** Picks the last item, and rolls the given evolution stage number. */
const scripted = (stageRoll: number, luckyChance?: number): Random => ({
  chance: (percentage) => percentage === luckyChance,
  integer: (min, max) => (min === 1 ? stageRoll : max),
  float: (min) => min,
  pick: (items) => items.at(-1)!,
});

const roll = (species: AreaSpecies[], stageRoll = 1, luckyChance?: number) =>
  rollEncounter(species, config, scripted(stageRoll, luckyChance));

describe('rollEncounter', () => {
  const stages = [build('first', 1), build('second', 2), build('third', 3)];

  it.each([
    [1, 'first'],
    [85, 'first'],
    [86, 'second'],
    [97, 'second'],
    [98, 'third'],
    [100, 'third'],
  ])('rolls the evolution stage by its weight: %i', (stageRoll, id) => {
    expect(roll(stages, stageRoll).speciesId).toBe(id);
  });

  it('falls back to the closest lower stage', () => {
    const [first, second, third] = stages;

    expect(roll([first, second], 100).speciesId).toBe('second');
    expect(roll([first, third], 90).speciesId).toBe('first');
    expect(roll([third], 1).speciesId).toBe('third');
  });

  it.each([SpeciesTrait.Legendary, SpeciesTrait.Mythical])(
    'meets a %s only with the legendary chance',
    (trait) => {
      const species = [build('common'), build('rare', 1, [trait])];

      expect(roll(species).speciesId).toBe('common');
      expect(roll(species, 1, legendaryChance).speciesId).toBe('rare');
      expect(roll([species[1]]).speciesId).toBe('rare');
    },
  );

  it('rolls the level, gender and shine', () => {
    expect(roll([build('one')])).toEqual({
      speciesId: 'one',
      level: 20,
      gender: PokemonGender.Female,
      isShiny: false,
    });
    expect(roll([build('one')], 1, config.pokemon.shinyChance).isShiny).toBe(
      true,
    );
  });

  it('refuses an area without species', () => {
    expect(() => roll([])).toThrow('No species lives in the area');
  });
});
