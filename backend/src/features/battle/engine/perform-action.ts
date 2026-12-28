import type { BattleMove } from '../types/battle.js';
import { ActionOutcome } from '../types/action-outcome.enum.js';
import type { Side } from '../types/side.enum.js';
import { announceMove } from './steps/action/announce-move.js';
import { applyActionBlocker } from './steps/action/apply-action-blocker.js';
import { rollBlocker } from './steps/action/roll-blocker.js';
import { checkConfusion } from './steps/action/check-confusion.js';
import { checkTypeImmunity } from './steps/action/check-type-immunity.js';
import { dealHits } from './steps/action/deal-hits.js';
import { inflictAilment } from './steps/action/inflict-ailment.js';
import { rollMoveResult } from './steps/action/roll-move-result.js';
import { skipFaintedAttacker } from './steps/action/skip-fainted-attacker.js';
import { skipFlinchedAttacker } from './steps/action/skip-flinched-attacker.js';
import { snapOutOfConfusion } from './steps/action/snap-out-of-confusion.js';
import { wakeUpOrThawOut } from './steps/action/wake-up-or-thaw-out.js';
import type { Turn } from './turn.js';
import { type ActionStep, TurnAction } from './turn-action.js';

const ACTION_STEPS: ActionStep[] = [
  skipFaintedAttacker,
  skipFlinchedAttacker,
  rollBlocker,
  wakeUpOrThawOut,
  checkConfusion,
  applyActionBlocker,
  announceMove,
  rollMoveResult,
  checkTypeImmunity,
  dealHits,
  inflictAilment,
];

export function performAction(
  turn: Turn,
  side: Side,
  move: BattleMove,
): ActionOutcome {
  const action = new TurnAction(turn, side, move);
  const outcome = runSteps(action);

  snapOutOfConfusion(action);

  return outcome;
}

function runSteps(action: TurnAction): ActionOutcome {
  for (const step of ACTION_STEPS) {
    const outcome = step(action);

    if (outcome) return outcome;
  }

  return action.moveRoll.causesFlinch
    ? ActionOutcome.CausedFlinch
    : ActionOutcome.Used;
}
