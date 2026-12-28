import type { BattleState } from '../../../common/schemas/battle-state.schema.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import type gameConfig from '../../../config/game.config.js';

const PAID_BATTLES = [BattleType.Trainer, BattleType.Gym];

type TrainersConfig = Pick<
  ReturnType<typeof gameConfig>['trainers'],
  'minPayoutRatio'
>;

interface PayoutInput {
  fullPayout: number;
  trainerLevels: number[];
  playerLevels: number[];
}

/** A player that outlevels the trainer is paid less. */
export function trainerPayout(
  { fullPayout, trainerLevels, playerLevels }: PayoutInput,
  { minPayoutRatio }: TrainersConfig,
): number {
  if (playerLevels.length === 0) return fullPayout;

  const levelRatio = average(trainerLevels) / average(playerLevels);
  const ratio = Math.min(1, Math.max(minPayoutRatio, levelRatio));

  return floorMoney(fullPayout * ratio);
}

export function battlePayout(
  {
    type,
    status,
    state,
  }: { type: BattleType; status: BattleStatus; state: BattleState },
  config: TrainersConfig,
) {
  const { trainer, playerSide, opponentSide } = state;

  if (
    !PAID_BATTLES.includes(type) ||
    status !== BattleStatus.Won ||
    !trainer?.payout
  ) {
    return null;
  }

  return {
    fullAmount: trainer.payout,
    amount: trainerPayout(
      {
        fullPayout: trainer.payout,
        trainerLevels: opponentSide.combatants.map(({ level }) => level),
        playerLevels: playerSide.combatants
          .filter(({ hasEnteredField }) => hasEnteredField)
          .map(({ level }) => level),
      },
      config,
    ),
  };
}

export const average = (numbers: number[]) =>
  numbers.reduce((sum, number) => sum + number, 0) / numbers.length;

/** Rounds first, so that float errors don't take a Pokédollar away. */
export const floorMoney = (amount: number) =>
  Math.floor(Number(amount.toFixed(6)));
