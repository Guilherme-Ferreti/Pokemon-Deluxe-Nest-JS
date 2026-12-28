import { describe, expect, it } from 'vitest';
import { BattleStatus } from '../../../../../src/common/types/battle-status.enum.js';
import { BattleType } from '../../../../../src/common/types/battle-type.enum.js';
import {
  ensureBallCanBeThrown,
  throwBall,
} from '../../../../../src/features/battle/engine/throw-ball.js';
import { Side } from '../../../../../src/features/battle/types/side.enum.js';
import { buildTurn, logOf, tackle } from '../support/builders.js';

describe('throwBall', () => {
  it('catches the wild Pokémon', () => {
    const turn = buildTurn({ opponent: { isShiny: true }, rolls: [true] });

    expect(throwBall(turn, 'Poké Ball', 17.5)).toBe(BattleStatus.Caught);

    expect(turn.random.chances).toEqual([17.5]);
    expect(turn.state.turn).toBe(1);
    expect(logOf(turn)).toEqual([
      'event: You threw a Poké Ball!',
      'result: Gotcha! Shiny Pidgey was caught!',
    ]);
  });

  it('lets the wild Pokémon attack when it breaks free', () => {
    const turn = buildTurn({
      state: { turn: 3 },
      rolls: [false, tackle, true, false, 1],
    });

    expect(throwBall(turn, 'Ultra Ball', 20)).toBe(BattleStatus.Ongoing);

    turn.random.expectAllRollsUsed();
    expect(turn.state.turn).toBe(4);
    expect(turn.active(Side.Player).currentHp).toBe(218 - 46);
    expect(logOf(turn)).toEqual([
      'event: You threw an Ultra Ball!',
      'event: Oh no! The Pokémon broke free!',
      'move: The wild Pidgey used Tackle!',
      'damage: It dealt 46 HP damage.',
    ]);
  });
});

describe('ensureBallCanBeThrown', () => {
  it('refuses a battle that is not wild', () => {
    const turn = buildTurn({ type: BattleType.Trainer });

    expect(() => ensureBallCanBeThrown(turn)).toThrow(
      'You can only throw a ball at a wild Pokémon.',
    );
  });

  it.each([
    ['over', BattleStatus.Won, false],
    ['awaiting a send-out', BattleStatus.Ongoing, true],
  ])('refuses a battle that is %s', (_, status, isAwaitingSendOut) => {
    const turn = buildTurn({ status, state: { isAwaitingSendOut } });

    expect(() => ensureBallCanBeThrown(turn)).toThrow(
      "You can't take a turn in this battle right now.",
    );
  });
});
