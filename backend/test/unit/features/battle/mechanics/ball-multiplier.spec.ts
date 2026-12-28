import { describe, expect, it } from 'vitest';
import { Ailment } from '../../../../../src/common/types/ailment.enum.js';
import { Area } from '../../../../../src/common/types/area.enum.js';
import { PokemonGender } from '../../../../../src/common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import {
  ballMultiplier,
  type CatchContext,
  isGuaranteed,
} from '../../../../../src/features/battle/mechanics/ball-multiplier.js';
import { eevee, pidgey, rules } from '../support/builders.js';

const { Bug, Electric, Flying, Grass, Ground, Normal, Poison } = PokemonType;
const { Rock, Steel, Water } = PokemonType;
const { Female, Genderless, Male } = PokemonGender;

const levels = (active: number, wild: number) => ({
  active: eevee({ level: active }),
  wild: pidgey({ level: wild, types: [Normal] }),
});

const ofType = (...types: PokemonType[]) => ({ wild: pidgey({ types }) });

const couple = (wild: PokemonGender, active: PokemonGender) => ({
  wild: eevee({ gender: wild }),
  active: eevee({ gender: active }),
});

const multiplier = (
  slug: string,
  context: Partial<CatchContext> = {},
  catchRateMultiplier = 1,
) =>
  ballMultiplier(
    { slug, catchRateMultiplier },
    {
      turn: 5,
      area: Area.Meadow,
      isNight: false,
      wild: pidgey({ level: 30, types: [Normal] }),
      active: eevee({ level: 30 }),
      isUltraBeast: false,
      evolvesWithMoonStone: false,
      ownsSpecies: false,
      ...context,
    },
    rules.catching,
  );

describe('ballMultiplier', () => {
  it('is the catch rate of a ball without a condition', () => {
    expect(multiplier('ultra-ball', {}, 2)).toBe(2);
  });

  it.each<[string, Partial<CatchContext>, number]>([
    ['quick-ball', { turn: 1 }, 5],
    ['quick-ball', { turn: 2 }, 1],
    ['timer-ball', { turn: 1 }, 1],
    ['timer-ball', { turn: 2 }, 1.3],
    ['timer-ball', { turn: 11 }, 4],
    ['timer-ball', { turn: 20 }, 4],
    ['repeat-ball', { ownsSpecies: true }, 3.5],
    ['repeat-ball', {}, 1],
    ['nest-ball', levels(30, 2), 3],
    ['nest-ball', levels(30, 11), 2],
    ['nest-ball', levels(30, 20), 1],
    ['nest-ball', levels(30, 40), 1],
    ['level-ball', levels(40, 10), 8],
    ['level-ball', levels(39, 10), 4],
    ['level-ball', levels(20, 10), 4],
    ['level-ball', levels(19, 10), 2],
    ['level-ball', levels(11, 10), 2],
    ['level-ball', levels(10, 10), 1],
    ['dusk-ball', { isNight: true }, 3],
    ['dusk-ball', { area: Area.Cave }, 3],
    ['dusk-ball', {}, 1],
    ['dream-ball', { wild: pidgey({ ailment: Ailment.Sleep }) }, 4],
    ['dream-ball', { wild: pidgey({ ailment: Ailment.Paralysis }) }, 1],
    ['love-ball', couple(Female, Male), 8],
    ['love-ball', couple(Male, Male), 1],
    ['love-ball', couple(Genderless, Genderless), 1],
    ['love-ball', { wild: pidgey({ gender: Female }) }, 1],
    ['moon-ball', { evolvesWithMoonStone: true }, 4],
    ['moon-ball', {}, 1],
    ['net-ball', ofType(Bug), 3.5],
    ['net-ball', ofType(Poison, Grass), 3.5],
    ['net-ball', {}, 1],
    ['lure-ball', ofType(Water), 3.5],
    ['lure-ball', {}, 1],
    ['dive-ball', { area: Area.Coast }, 3.5],
    ['dive-ball', { area: Area.Forest }, 1],
    ['heavy-ball', ofType(Rock), 3.5],
    ['heavy-ball', ofType(Steel), 3.5],
    ['heavy-ball', ofType(Ground), 3.5],
    ['heavy-ball', {}, 1],
    ['fast-ball', ofType(Electric), 3.5],
    ['fast-ball', ofType(Normal, Flying), 3.5],
    ['fast-ball', {}, 1],
    ['beast-ball', { isUltraBeast: true }, 5],
  ])(
    'boosts the %s only under its condition (case %#)',
    (slug, context, expected) => {
      expect(multiplier(slug, context)).toBeCloseTo(expected, 4);
    },
  );

  it('keeps the low catch rate of the Beast Ball for other Pokémon', () => {
    expect(multiplier('beast-ball', {}, 0.1)).toBe(0.1);
  });
});

it('guarantees a catch only with the Master Ball', () => {
  expect(isGuaranteed({ slug: 'master-ball' })).toBe(true);
  expect(isGuaranteed({ slug: 'ultra-ball' })).toBe(false);
});
