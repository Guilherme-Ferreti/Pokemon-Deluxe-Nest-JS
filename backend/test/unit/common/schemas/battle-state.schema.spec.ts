import { describe, expect, it } from 'vitest';
import { battleStateSchema } from '../../../../src/common/schemas/battle-state.schema.js';
import {
  buildCombatant,
  buildState,
} from '../../features/battle/support/builders.js';

const withCombatant = (combatant: object) => ({
  ...buildState(),
  playerSide: {
    combatants: [{ ...buildCombatant(), ...combatant }],
    activeIndex: 0,
  },
});

describe('battleStateSchema', () => {
  it('accepts a valid state', () => {
    expect(battleStateSchema.parse(buildState())).toEqual(buildState());
  });

  it.each([
    ['a turn below 1', { ...buildState(), turn: 0 }],
    [
      'a side without combatants',
      { ...buildState(), playerSide: { combatants: [], activeIndex: 0 } },
    ],
    [
      'an active index out of range',
      {
        ...buildState(),
        playerSide: { combatants: [buildCombatant()], activeIndex: 1 },
      },
    ],
    ['HP above the max HP', withCombatant({ maxHp: 10, currentHp: 11 })],
    ['negative HP', withCombatant({ currentHp: -1 })],
    ['a level above the max', withCombatant({ level: 101 })],
    ['confusion as a lasting ailment', withCombatant({ ailment: 'confusion' })],
  ])('rejects %s', (_, state) => {
    expect(battleStateSchema.safeParse(state).success).toBe(false);
  });
});
