import { describe, expect, it } from 'vitest';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import {
  damageTakenByType,
  typeMultiplier,
} from '../../../../../src/features/pokemon/mechanics/type-effectiveness.js';

const { Dragon, Electric, Fire, Flying, Grass, Ground, Steel, Water } =
  PokemonType;

describe('typeMultiplier', () => {
  it.each([
    [Water, [Fire], 2],
    [Water, [Fire, Ground], 4],
    [Fire, [Grass, Steel], 4],
    [Fire, [Water, Dragon], 0.25],
    [Grass, [Water, Flying], 1],
    [Electric, [Water, Ground], 0],
    [Fire, [Electric], 1],
  ])('makes %s against %s deal x%d', (attack, defenders, multiplier) => {
    expect(typeMultiplier(attack, defenders)).toBe(multiplier);
  });
});

describe('damageTakenByType', () => {
  it('has a multiplier for every attack type', () => {
    const damageTaken = damageTakenByType([Fire, Flying]);

    expect(Object.keys(damageTaken)).toHaveLength(18);
    expect(damageTaken).toMatchObject({ rock: 4, water: 2, ground: 0 });
  });
});
