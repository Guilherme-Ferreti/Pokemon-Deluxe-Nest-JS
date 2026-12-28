import { describe, expect, it } from 'vitest';
import { Ailment } from '../../../../../src/common/types/ailment.enum.js';
import { BattleStatus } from '../../../../../src/common/types/battle-status.enum.js';
import { playSwitch } from '../../../../../src/features/battle/engine/play-turn.js';
import { Side } from '../../../../../src/features/battle/types/side.enum.js';
import {
  buildTurn,
  eevee,
  growl,
  logOf,
  pikachu,
  tackle,
} from '../support/builders.js';

const HIT = [true, false, 1];

describe('playSwitch', () => {
  it('switches in the chosen Pokémon, which the opponent then attacks', () => {
    const turn = buildTurn({
      state: {
        turn: 3,
        playerSide: {
          combatants: [
            pikachu({ ailment: Ailment.Paralysis, confusionTurnsLeft: 2 }),
            eevee(),
          ],
          activeIndex: 0,
        },
      },
      rolls: [tackle, ...HIT],
    });

    expect(playSwitch(turn, 1)).toBe(BattleStatus.Ongoing);

    turn.random.expectAllRollsUsed();
    expect(turn.state.turn).toBe(4);
    expect(turn.state.playerSide.activeIndex).toBe(1);
    expect(turn.active(Side.Player)).toMatchObject({
      hasEnteredField: true,
      currentHp: 218 - 46,
    });
    expect(turn.state.playerSide.combatants[0]).toMatchObject({
      currentHp: 218,
      confusionTurnsLeft: 0,
      ailment: Ailment.Paralysis,
    });
    expect(turn.active(Side.Opponent).currentHp).toBe(218);
    expect(logOf(turn)).toEqual([
      'event: You switched Pokémon to Eevee.',
      'move: The wild Pidgey used Tackle!',
      'damage: It dealt 46 HP damage.',
    ]);
  });

  it('still deals end-of-turn damage to both sides', () => {
    const turn = buildTurn({
      state: {
        playerSide: {
          combatants: [pikachu(), eevee({ ailment: Ailment.Burn })],
          activeIndex: 0,
        },
      },
      opponent: { moveIds: ['Growl'], ailment: Ailment.Poison },
      rolls: [growl, true],
    });

    playSwitch(turn, 1);

    expect(turn.active(Side.Player).currentHp).toBe(218 - 13);
    expect(turn.active(Side.Opponent).currentHp).toBe(218 - 27);
    expect(logOf(turn)).toEqual([
      'event: You switched Pokémon to Eevee.',
      'move: The wild Pidgey used Growl!',
      'detail: Eevee is hurt by its burn!',
      'damage: It dealt 13 HP damage.',
      'detail: The wild Pidgey is hurt by poison!',
      'damage: It dealt 27 HP damage.',
    ]);
  });

  it('awaits a send-out when the switched-in Pokémon faints', () => {
    const turn = buildTurn({
      state: {
        playerSide: {
          combatants: [pikachu(), eevee({ currentHp: 10 })],
          activeIndex: 0,
        },
      },
      rolls: [tackle, ...HIT],
    });

    expect(playSwitch(turn, 1)).toBe(BattleStatus.Ongoing);
    expect(turn.state.isAwaitingSendOut).toBe(true);
    expect(logOf(turn).at(-1)).toBe('event: Eevee fainted!');
  });

  it.each([
    ['in battle', 0, 'Pikachu is already in battle.'],
    ['fainted', 1, "Shiny Eevee has fainted and can't battle."],
    ['not in the team', 2, "That Pokémon isn't in this battle."],
  ])('refuses a Pokémon that is %s', (_, combatantIndex, message) => {
    const turn = buildTurn({
      state: {
        playerSide: {
          combatants: [pikachu(), eevee({ isShiny: true, currentHp: 0 })],
          activeIndex: 0,
        },
      },
    });

    expect(() => playSwitch(turn, combatantIndex)).toThrow(message);
  });

  it('refuses a switch while awaiting a send-out', () => {
    const turn = buildTurn({
      state: {
        playerSide: { combatants: [pikachu(), eevee()], activeIndex: 0 },
        isAwaitingSendOut: true,
      },
    });

    expect(() => playSwitch(turn, 1)).toThrow(
      "You can't take a turn in this battle right now.",
    );
  });
});
