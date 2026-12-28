import { describe, expect, it } from 'vitest';
import { GenderRate } from '../../../../../src/common/types/gender-rate.enum.js';
import { PokemonGender } from '../../../../../src/common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import gameConfig from '../../../../../src/config/game.config.js';
import { describeFloor } from '../../../../../src/features/battle/mechanics/tower-floor.js';
import { rollTowerOpponent } from '../../../../../src/features/battle-tower/mechanics/tower-opponent-roll.js';

const random = {
  chance: () => false,
  integer: (min: number) => min,
  float: (min: number) => min,
  pick: <T>(items: readonly T[]) => items[0],
};

describe('rollTowerOpponent', () => {
  it("has a team of the floor's size, level and boost", () => {
    const config = gameConfig();
    const species = {
      id: 'weedle',
      name: 'Weedle',
      types: [PokemonType.Bug],
    };

    const opponent = rollTowerOpponent(
      [{ ...species, genderRate: GenderRate.OnlyMale }],
      describeFloor(550, config),
      config.pokemon,
      random,
    );

    expect(opponent).toEqual({
      name: 'Tower Trainer Sam',
      team: Array.from({ length: 3 }, () => ({
        species,
        level: 100,
        boost: 50,
        gender: PokemonGender.Male,
        isShiny: false,
      })),
    });
  });
});
