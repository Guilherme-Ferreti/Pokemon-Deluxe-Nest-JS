import { describe, expect, it } from 'vitest';
import { BattleStatus } from '../../../../../src/common/types/battle-status.enum.js';
import { BattleType } from '../../../../../src/common/types/battle-type.enum.js';
import {
  battlePayout,
  trainerPayout,
} from '../../../../../src/features/battle/mechanics/trainer-payout.js';
import {
  buildState,
  eevee,
  pidgey,
  pikachu,
  rules,
} from '../support/builders.js';

describe('trainerPayout', () => {
  it.each([
    ['pays in full to a lower team', [30], 10_000],
    ['pays in full to an equal team', [40], 10_000],
    ['pays less to a higher team', [50], 8_000],
    ['compares the averages', [60, 100], 5_000],
    ['pays in full without a team', [], 10_000],
  ])('%s', (_, playerLevels, amount) => {
    expect(
      trainerPayout(
        { fullPayout: 10_000, trainerLevels: [35, 45], playerLevels },
        rules.trainers,
      ),
    ).toBe(amount);
  });

  it('never pays less than the minimum share', () => {
    expect(
      trainerPayout(
        { fullPayout: 1_000, trainerLevels: [1], playerLevels: [100] },
        rules.trainers,
      ),
    ).toBe(1_000 * rules.trainers.minPayoutRatio);
  });

  it('rounds down', () => {
    expect(
      trainerPayout(
        { fullPayout: 100, trainerLevels: [2], playerLevels: [3] },
        rules.trainers,
      ),
    ).toBe(66);
  });
});

describe('battlePayout', () => {
  const state = buildState({
    playerSide: {
      combatants: [pikachu({ level: 50 }), eevee({ level: 100 })],
      activeIndex: 0,
    },
    opponentSide: {
      combatants: [pidgey({ level: 20 }), pidgey({ level: 30 })],
      activeIndex: 0,
    },
    trainer: { id: null, name: 'Bug Catcher Sam', payout: 1_000 },
  });
  const won = { type: BattleType.Trainer, status: BattleStatus.Won, state };

  it('counts only the Pokémon that entered the field', () => {
    expect(battlePayout(won, rules.trainers)).toEqual({
      amount: 500,
      fullAmount: 1_000,
    });
  });

  it('pays for a gym win too', () => {
    expect(
      battlePayout({ ...won, type: BattleType.Gym }, rules.trainers),
    ).toEqual({ amount: 500, fullAmount: 1_000 });
  });

  it.each([
    ['an Elite Four battle', { type: BattleType.EliteFour }],
    ['a loss', { status: BattleStatus.Lost }],
    ['a forfeit', { status: BattleStatus.Forfeited }],
    ['a wild battle', { type: BattleType.Wild }],
    ['a trainer without a payout', { state: buildState() }],
  ])('pays nothing for %s', (_, change) => {
    expect(battlePayout({ ...won, ...change }, rules.trainers)).toBeNull();
  });
});
