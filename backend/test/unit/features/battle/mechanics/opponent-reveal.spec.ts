import { describe, expect, it } from 'vitest';
import { BattleType } from '../../../../../src/common/types/battle-type.enum.js';
import { isOpponentRevealed } from '../../../../../src/features/battle/mechanics/opponent-reveal.js';
import { pidgey } from '../support/builders.js';

describe('isOpponentRevealed', () => {
  const side = {
    combatants: [
      pidgey({ hasEnteredField: true }),
      pidgey({ hasEnteredField: false }),
      pidgey({ hasEnteredField: false }),
    ],
    activeIndex: 1,
  };

  const revealed = (type: BattleType) =>
    side.combatants.map((_, index) => isOpponentRevealed(type, side, index));

  it.each([BattleType.Gym, BattleType.EliteFour])(
    'hides who was not sent out in a %s battle',
    (type) => {
      expect(revealed(type)).toEqual([true, true, false]);
    },
  );

  it.each([BattleType.Wild, BattleType.Trainer])(
    'shows the whole team in a %s battle',
    (type) => {
      expect(revealed(type)).toEqual([true, true, true]);
    },
  );
});
