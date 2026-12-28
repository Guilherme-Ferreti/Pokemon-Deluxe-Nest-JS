import { describe, expect, it } from 'vitest';
import { isNotableCapture } from '../../../../../src/features/captures/mechanics/notable-capture.js';

const ordinary = { level: 59, isShiny: false, isLegendary: false };

describe('isNotableCapture', () => {
  it.each([
    ['an ordinary Pokémon', {}, false],
    ['a shiny', { isShiny: true }, true],
    ['a legendary', { isLegendary: true }, true],
    ['a high level', { level: 60 }, true],
  ])('says whether %s is notable', (_, attributes, isNotable) => {
    expect(isNotableCapture({ ...ordinary, ...attributes }, 60)).toBe(
      isNotable,
    );
  });
});
