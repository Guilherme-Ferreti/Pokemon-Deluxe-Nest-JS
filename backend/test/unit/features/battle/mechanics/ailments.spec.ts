import { describe, expect, it } from 'vitest';
import { Ailment } from '../../../../../src/common/types/ailment.enum.js';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import {
  canInflict,
  rollActionBlocker,
  rollAilmentTurns,
} from '../../../../../src/features/battle/mechanics/ailments.js';
import { ActionBlocker } from '../../../../../src/features/battle/types/action-blocker.enum.js';
import { buildCombatant, rules } from '../support/builders.js';
import { scriptedRandom } from '../support/scripted-random.js';

const { battle } = rules;

describe('canInflict', () => {
  it.each([
    [Ailment.Burn as const, PokemonType.Fire],
    [Ailment.Freeze as const, PokemonType.Ice],
    [Ailment.Paralysis as const, PokemonType.Electric],
    [Ailment.Poison as const, PokemonType.Poison],
    [Ailment.Poison as const, PokemonType.Steel],
  ])('keeps %s from %s types only', (ailment, type) => {
    const immune = buildCombatant({ types: [PokemonType.Water, type] });

    expect(canInflict(ailment, immune)).toBe(false);
    expect(canInflict(ailment, buildCombatant())).toBe(true);
  });

  it('allows confusion on top of an ailment, but not twice', () => {
    const burned = buildCombatant({ ailment: Ailment.Burn });
    const confused = buildCombatant({ confusionTurnsLeft: 1 });

    expect(canInflict(Ailment.Confusion, burned)).toBe(true);
    expect(canInflict(Ailment.Sleep, burned)).toBe(false);
    expect(canInflict(Ailment.Confusion, confused)).toBe(false);
    expect(canInflict(Ailment.Sleep, confused)).toBe(true);
  });

  it.each([Ailment.Burn as const, Ailment.Confusion as const])(
    'keeps %s from a fainted Pokémon',
    (ailment) => {
      expect(canInflict(ailment, buildCombatant({ currentHp: 0 }))).toBe(false);
    },
  );
});

describe('rollActionBlocker', () => {
  const { Freeze, Sleep, Paralysis, Burn } = Ailment;

  it.each([
    ['has no ailment', null, 0, 0, [], null],
    ['stays frozen', Freeze, 0, 0, [false], ActionBlocker.Frozen],
    ['thaws out', Freeze, 0, 0, [true], null],
    ['is asleep', Sleep, 2, 0, [], ActionBlocker.Asleep],
    ['wakes up', Sleep, 0, 0, [], null],
    ['hurts itself', null, 0, 3, [true], ActionBlocker.HurtItselfInConfusion],
    ['acts despite confusion', null, 0, 3, [false], null],
    ['is fully paralyzed', Paralysis, 0, 0, [true], ActionBlocker.Paralyzed],
    ['acts despite paralysis', Paralysis, 0, 0, [false], null],
    [
      'is confused and paralyzed',
      Paralysis,
      0,
      2,
      [false, true],
      ActionBlocker.Paralyzed,
    ],
    [
      'is confused after thawing',
      Freeze,
      0,
      2,
      [true, true],
      ActionBlocker.HurtItselfInConfusion,
    ],
    ['is burned', Burn, 0, 0, [], null],
  ] as const)(
    'when the Pokémon %s',
    (_, ailment, ailmentTurnsLeft, confusionTurnsLeft, rolls, blocker) => {
      const random = scriptedRandom([...rolls]);
      const combatant = buildCombatant({
        ailment,
        ailmentTurnsLeft,
        confusionTurnsLeft,
      });

      expect(rollActionBlocker(combatant, battle, random)).toBe(blocker);
      random.expectAllRollsUsed();
    },
  );
});

describe('rollAilmentTurns', () => {
  it.each([
    [Ailment.Sleep as const, 1, 3],
    [Ailment.Confusion as const, 1, 4],
  ])('rolls %s between %i and %i turns', (ailment, min, max) => {
    const range: number[] = [];

    rollAilmentTurns(ailment, battle, {
      ...scriptedRandom([]),
      integer: (...args) => range.push(...args),
    });

    expect(range).toEqual([min, max]);
  });

  it('gives no countdown to the other ailments', () => {
    expect(rollAilmentTurns(Ailment.Burn, battle, scriptedRandom([]))).toBe(0);
  });
});
