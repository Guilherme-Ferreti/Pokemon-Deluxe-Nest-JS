import { isFainted } from '../../../mechanics/combatants.js';
import { ActionOutcome } from '../../../types/action-outcome.enum.js';
import type { TurnAction } from '../../turn-action.js';

export function skipFaintedAttacker({ attacker }: TurnAction) {
  if (isFainted(attacker)) return ActionOutcome.Skipped;
}
