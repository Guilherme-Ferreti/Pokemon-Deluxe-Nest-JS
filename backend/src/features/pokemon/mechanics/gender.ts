import { GenderRate } from '../../../common/types/gender-rate.enum.js';
import { PokemonGender } from '../../../common/types/pokemon-gender.enum.js';

const MALE_PERCENTAGE: Record<GenderRate, number> = {
  [GenderRate.Genderless]: 0,
  [GenderRate.OnlyMale]: 100,
  [GenderRate.RarelyFemale]: 87.5,
  [GenderRate.UsuallyMale]: 75,
  [GenderRate.Equal]: 50,
  [GenderRate.UsuallyFemale]: 25,
  [GenderRate.RarelyMale]: 12.5,
  [GenderRate.OnlyFemale]: 0,
};

export function rollGender(rate: GenderRate): PokemonGender {
  if (rate === GenderRate.Genderless) return PokemonGender.Genderless;

  return Math.random() * 100 < MALE_PERCENTAGE[rate]
    ? PokemonGender.Male
    : PokemonGender.Female;
}

export function isGenderPossible(rate: GenderRate, gender: PokemonGender) {
  switch (rate) {
    case GenderRate.Genderless:
      return gender === PokemonGender.Genderless;
    case GenderRate.OnlyMale:
      return gender === PokemonGender.Male;
    case GenderRate.OnlyFemale:
      return gender === PokemonGender.Female;
    default:
      return gender !== PokemonGender.Genderless;
  }
}

export function genderRatio(rate: GenderRate) {
  if (rate === GenderRate.Genderless) return null;

  return { male: MALE_PERCENTAGE[rate], female: 100 - MALE_PERCENTAGE[rate] };
}
