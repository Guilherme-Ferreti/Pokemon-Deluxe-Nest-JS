import { describe, expect, it } from 'vitest';
import { BattleStatus } from '../../../../../src/common/types/battle-status.enum.js';
import { BattleType } from '../../../../../src/common/types/battle-type.enum.js';
import { forfeit } from '../../../../../src/features/battle/engine/forfeit.js';
import { buildTurn } from '../support/builders.js';

describe('forfeit', () => {
  it.each([
    [BattleType.Wild, false, 'You got away safely!'],
    [BattleType.Wild, true, 'You got away safely!'],
    [BattleType.Trainer, false, 'You forfeited the battle.'],
  ])(
    'ends a %s battle, awaiting a send-out: %s',
    (type, isAwaitingSendOut, text) => {
      const turn = buildTurn({ type, state: { isAwaitingSendOut } });

      expect(forfeit(turn)).toBe(BattleStatus.Forfeited);
      expect(turn.state.log).toEqual([
        { turn: 1, kind: 'result', text, moveName: null },
      ]);
    },
  );

  it('refuses a battle that has already ended', () => {
    expect(() => forfeit(buildTurn({ status: BattleStatus.Won }))).toThrow(
      'This battle has already ended.',
    );
  });
});
