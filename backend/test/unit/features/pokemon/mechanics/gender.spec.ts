import { afterEach, describe, expect, it, vi } from 'vitest';
import { GenderRate } from '../../../../../src/common/types/gender-rate.enum.js';
import { PokemonGender } from '../../../../../src/common/types/pokemon-gender.enum.js';
import {
  isGenderPossible,
  rollGender,
} from '../../../../../src/features/pokemon/mechanics/gender.js';

const { Male, Female, Genderless } = PokemonGender;

describe('rollGender', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    [GenderRate.Genderless, 0, Genderless],
    [GenderRate.OnlyMale, 0.999, Male],
    [GenderRate.OnlyFemale, 0, Female],
    [GenderRate.RarelyFemale, 0.874, Male],
    [GenderRate.RarelyFemale, 0.875, Female],
    [GenderRate.RarelyMale, 0.124, Male],
    [GenderRate.RarelyMale, 0.125, Female],
  ])('with rate %s and a roll of %d gives %s', (rate, roll, gender) => {
    vi.spyOn(Math, 'random').mockReturnValue(roll);

    expect(rollGender(rate)).toBe(gender);
  });
});

describe('isGenderPossible', () => {
  it.each([
    [GenderRate.Genderless, [Genderless]],
    [GenderRate.OnlyMale, [Male]],
    [GenderRate.OnlyFemale, [Female]],
    [GenderRate.Equal, [Male, Female]],
  ])('with rate %s allows only %j', (rate, allowed) => {
    const possible = [Male, Female, Genderless].filter((gender) =>
      isGenderPossible(rate, gender),
    );

    expect(possible).toEqual(allowed);
  });
});
