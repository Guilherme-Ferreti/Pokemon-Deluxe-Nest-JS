import { describe, expect, it } from 'vitest';
import { BattleStatus } from '../../../../../src/common/types/battle-status.enum.js';
import { BattleType } from '../../../../../src/common/types/battle-type.enum.js';
import {
  earnedExperience,
  sharedExperience,
} from '../../../../../src/features/battle/mechanics/earned-experience.js';
import {
  buildState,
  eevee,
  pidgey,
  pikachu,
  rules,
} from '../support/builders.js';

const knockedOutBy = (index: number) =>
  pidgey({ currentHp: 0, knockedOutBy: index });

describe('earnedExperience', () => {
  it('pays every Pokémon that entered the field for each defeated opponent', () => {
    const state = buildState({
      playerSide: {
        combatants: [
          pikachu(),
          pikachu({ level: 25 }),
          eevee({ hasEnteredField: false }),
        ],
        activeIndex: 0,
      },
      opponentSide: {
        combatants: [knockedOutBy(0), knockedOutBy(1), pidgey()],
        activeIndex: 2,
      },
    });

    expect(
      earnedExperience(
        { type: BattleType.Trainer, status: BattleStatus.Lost, state },
        rules.experience,
      ),
    ).toEqual([
      { combatantIndex: 0, amount: 937, isFromExperienceShare: false },
      { combatantIndex: 1, amount: 1875, isFromExperienceShare: false },
    ]);
  });

  it('pays a catch like a knockout by the active Pokémon', () => {
    const state = buildState({
      playerSide: {
        combatants: [pikachu(), pikachu()],
        activeIndex: 1,
      },
    });

    const amounts = (status: BattleStatus) =>
      earnedExperience(
        { type: BattleType.Wild, status, state },
        rules.experience,
      ).map(({ amount }) => amount);

    expect(amounts(BattleStatus.Caught)).toEqual([250, 375]);
    expect(amounts(BattleStatus.Forfeited)).toEqual([0, 0]);
  });
});

describe('sharedExperience', () => {
  const share = (type: BattleType, opponent = knockedOutBy(0)) =>
    sharedExperience(
      {
        type,
        status: BattleStatus.Won,
        state: buildState({
          playerSide: { combatants: [pikachu(), eevee()], activeIndex: 0 },
          opponentSide: { combatants: [opponent, opponent], activeIndex: 1 },
        }),
      },
      rules.experience,
    );

  it('pays half, without the knockout bonus, to those that stayed out', () => {
    expect(share(BattleType.Trainer)).toEqual([
      { combatantIndex: 1, amount: 375, isFromExperienceShare: true },
    ]);
  });

  it('pays nothing without a knockout or in the Battle Tower', () => {
    expect(share(BattleType.Wild, pidgey())).toEqual([]);
    expect(share(BattleType.BattleTower)).toEqual([]);
  });
});
