import { describe, expect, it } from 'vitest';
import type { Combatant } from '../../../../../src/common/schemas/battle-state.schema.js';
import { Ailment } from '../../../../../src/common/types/ailment.enum.js';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import {
  confusionDamage,
  endOfTurnDamage,
  hitDamage,
} from '../../../../../src/features/battle/mechanics/damage.js';
import { calculateStats } from '../../../../../src/features/pokemon/mechanics/stats.js';
import { buildCombatant, buildMove, rules } from '../support/builders.js';

const at = (level: number, types: PokemonType[], other?: Partial<Combatant>) =>
  buildCombatant({ level, types, ...other });

const NORMAL_HIT = { isCritical: false, randomFactor: 1 };
const { Dragon, Fire, Ghost, Grass, Normal, Water } = PokemonType;
const tackle = buildMove({ power: 80 });
const ember = buildMove({ type: Fire, power: 80 });

const hitsToKnockOut = (
  attacker: Combatant,
  defender: Combatant,
  move = tackle,
) =>
  Math.ceil(
    calculateStats(defender, rules.pokemon).hp /
      hitDamage(attacker, defender, move, NORMAL_HIT, rules),
  );

describe('hitDamage', () => {
  it('balances the levels', () => {
    const level100 = at(100, [Fire]);
    const level50 = at(50, [Water]);

    expect(hitsToKnockOut(level100, at(100, [Water]))).toBe(4);
    expect(hitsToKnockOut(level100, level50)).toBe(2);
    expect(hitsToKnockOut(level50, level100)).toBe(7);
    expect(hitsToKnockOut(level100, at(1, [Water]))).toBe(1);
  });

  it('gives a boosted Pokémon a chance against a higher level', () => {
    const level100 = at(100, [Grass]);
    const boosted = at(50, [Fire], { boost: 100 });

    expect(hitsToKnockOut(boosted, level100, ember)).toBe(2);
    expect(hitsToKnockOut(level100, boosted)).toBe(8);
  });

  it.each([
    ['no multiplier', [Water], false, false, 1, null, 114],
    ['STAB', [Fire], false, false, 1, null, 171],
    ['a critical hit', [Water], false, true, 1, null, 171],
    ['a shiny defender', [Water], true, false, 1, null, 85],
    ['a low random factor', [Water], false, false, 0.85, null, 97],
    ['a burned attacker', [Water], false, false, 1, Ailment.Burn as const, 57],
    ['all but the burn', [Fire], true, true, 0.85, null, 163],
  ])(
    'applies %s',
    (_, types, isShiny, isCritical, randomFactor, ailment, damage) => {
      const hit = { isCritical, randomFactor };

      expect(
        hitDamage(
          at(100, types, { ailment }),
          at(100, [Normal], { isShiny }),
          ember,
          hit,
          rules,
        ),
      ).toBe(damage);
    },
  );

  it.each([
    ['an immune defender', tackle, Ghost],
    ['a move without power', buildMove({ power: null }), Normal],
  ])('deals no damage with %s', (_, move, type) => {
    expect(
      hitDamage(at(100, [Normal]), at(100, [type]), move, NORMAL_HIT, rules),
    ).toBe(0);
  });

  it('deals at least 1 damage', () => {
    expect(
      hitDamage(
        at(1, [Normal]),
        at(1, [Water, Dragon], { isShiny: true }),
        buildMove({ type: Fire, power: 10 }),
        { isCritical: false, randomFactor: 0.85 },
        rules,
      ),
    ).toBe(1);
  });
});

describe('endOfTurnDamage', () => {
  it.each([
    [Ailment.Burn as const, 400, 25],
    [Ailment.Poison as const, 400, 50],
    [Ailment.Burn as const, 10, 1],
    [Ailment.Paralysis as const, 400, 0],
    [null, 400, 0],
  ])('with %s and %i max HP is %i', (ailment, maxHp, damage) => {
    expect(endOfTurnDamage({ ailment, maxHp }, rules)).toBe(damage);
  });
});

describe('confusionDamage', () => {
  it.each([
    [false, 31],
    [true, 29],
  ])('when shiny is %s deals %i', (isShiny, damage) => {
    expect(confusionDamage(buildCombatant({ isShiny }), rules)).toBe(damage);
  });
});
