import { describe, expect, it } from 'vitest';
import { PokemonGender } from '../../../../../src/common/types/pokemon-gender.enum.js';
import {
  displayBackSprite,
  displayFrontSprite,
  displayName,
  displayPortrait,
} from '../../../../../src/features/pokemon/mechanics/appearance.js';

const { Female, Male, Genderless } = PokemonGender;

const sprites = {
  backDefault: null,
  backFemale: null,
  backShiny: null,
  backShinyFemale: null,
  frontDefault: 'default.png',
  frontFemale: 'female.png',
  frontShiny: 'shiny.png',
  frontShinyFemale: 'shiny-female.png',
};

describe('displayName', () => {
  it('marks shiny Pokémon', () => {
    expect(displayName('Mew', false)).toBe('Mew');
    expect(displayName('Mew', true)).toBe('Shiny Mew');
  });
});

describe('displayBackSprite', () => {
  const withBacks = {
    ...sprites,
    backDefault: 'back.png',
    backFemale: 'back-female.png',
    backShiny: 'back-shiny.png',
    backShinyFemale: 'back-shiny-female.png',
  };

  it.each([
    [Male, false, 'back.png'],
    [Female, false, 'back-female.png'],
    [Male, true, 'back-shiny.png'],
    [Female, true, 'back-shiny-female.png'],
  ])('picks the sprite of a %s with shiny %s', (gender, isShiny, sprite) => {
    expect(displayBackSprite(withBacks, gender, isShiny)).toBe(sprite);
  });

  it('uses the shared back sprite when females look the same', () => {
    expect(
      displayBackSprite({ ...withBacks, backFemale: null }, Female, false),
    ).toBe('back.png');
  });

  it('falls back to the front sprite', () => {
    expect(displayBackSprite(sprites, Female, true)).toBe('shiny-female.png');
  });
});

describe('displayFrontSprite', () => {
  it.each([
    [Male, false, 'default.png'],
    [Genderless, false, 'default.png'],
    [Female, false, 'female.png'],
    [Male, true, 'shiny.png'],
    [Female, true, 'shiny-female.png'],
  ])('picks the sprite of a %s with shiny %s', (gender, isShiny, sprite) => {
    expect(displayFrontSprite(sprites, gender, isShiny)).toBe(sprite);
  });

  it('uses the shared sprites when females look the same', () => {
    const shared = { ...sprites, frontFemale: null, frontShinyFemale: null };

    expect(displayFrontSprite(shared, Female, false)).toBe('default.png');
    expect(displayFrontSprite(shared, Female, true)).toBe('shiny.png');
  });
});

describe('displayPortrait', () => {
  const portraits = { regular: 'regular.png', shiny: 'shiny.png' };

  it('picks the shiny portrait of a shiny Pokémon', () => {
    expect(displayPortrait(portraits, false)).toBe('regular.png');
    expect(displayPortrait(portraits, true)).toBe('shiny.png');
  });

  it('uses the regular portrait when there is no shiny one', () => {
    expect(displayPortrait({ ...portraits, shiny: null }, true)).toBe(
      'regular.png',
    );
  });
});
