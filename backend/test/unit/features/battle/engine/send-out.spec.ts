import { describe, expect, it } from 'vitest';
import { BattleStatus } from '../../../../../src/common/types/battle-status.enum.js';
import { sendOut } from '../../../../../src/features/battle/engine/send-out.js';
import { Side } from '../../../../../src/features/battle/types/side.enum.js';
import { buildTurn, eevee, pikachu } from '../support/builders.js';

const playerSide = {
  combatants: [pikachu({ currentHp: 0 }), eevee({ isShiny: true })],
  activeIndex: 0,
};

describe('sendOut', () => {
  it('sends out the chosen Pokémon as part of the last turn', () => {
    const turn = buildTurn({
      state: { turn: 3, playerSide, isAwaitingSendOut: true },
    });

    expect(sendOut(turn, 1)).toBe(BattleStatus.Ongoing);

    expect(turn.state).toMatchObject({ turn: 3, isAwaitingSendOut: false });
    expect(turn.active(Side.Player)).toMatchObject({
      speciesId: 'Eevee',
      hasEnteredField: true,
    });
    expect(turn.state.log).toEqual([
      { turn: 2, kind: 'event', text: 'Go! Shiny Eevee!', moveName: null },
    ]);
  });

  it.each([
    ['not awaiting one', BattleStatus.Ongoing, false],
    ['over', BattleStatus.Lost, true],
  ])('refuses when the battle is %s', (_, status, isAwaitingSendOut) => {
    const turn = buildTurn({
      status,
      state: { playerSide, isAwaitingSendOut },
    });

    expect(() => sendOut(turn, 1)).toThrow(
      "There's no Pokémon to send out right now.",
    );
  });

  it.each([
    ['fainted', 0, "Pikachu has fainted and can't battle."],
    ['not in the team', 2, "That Pokémon isn't in this battle."],
  ])('refuses a Pokémon that is %s', (_, combatantIndex, message) => {
    const turn = buildTurn({ state: { playerSide, isAwaitingSendOut: true } });

    expect(() => sendOut(turn, combatantIndex)).toThrow(message);
  });
});
