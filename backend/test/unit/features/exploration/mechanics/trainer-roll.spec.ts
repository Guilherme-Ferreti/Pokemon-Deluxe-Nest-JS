import { describe, expect, it } from 'vitest';
import { GenderRate } from '../../../../../src/common/types/gender-rate.enum.js';
import { PokemonGender } from '../../../../../src/common/types/pokemon-gender.enum.js';
import gameConfig from '../../../../../src/config/game.config.js';
import { rollTrainer } from '../../../../../src/features/exploration/mechanics/trainer-roll.js';

describe('rollTrainer', () => {
  it('has a team of wild Pokémon, and pays by its average level', () => {
    const levels = [4, 9];
    const trainer = rollTrainer(
      [
        {
          id: 'weedle',
          traits: [],
          genderRate: GenderRate.OnlyMale,
          evolutionStage: 1,
          wildMinLevel: 3,
          wildMaxLevel: 9,
        },
      ],
      gameConfig(),
      {
        chance: () => false,
        integer: (min, max) => {
          if (max === 9) return levels.shift()!;

          return max === 3 ? 2 : min;
        },
        float: (min) => min,
        pick: (items) => items[0],
      },
    );

    const weedle = {
      speciesId: 'weedle',
      gender: PokemonGender.Male,
      isShiny: false,
    };

    expect(trainer).toEqual({
      name: 'Youngster Sam',
      payout: 650,
      team: [
        { ...weedle, level: 4 },
        { ...weedle, level: 9 },
      ],
    });
  });
});
