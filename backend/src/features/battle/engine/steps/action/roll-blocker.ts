import { rollActionBlocker } from '../../../mechanics/ailments.js';
import type { TurnAction } from '../../turn-action.js';

export function rollBlocker(action: TurnAction) {
  const { rules, random } = action.turn;

  action.blocker = rollActionBlocker(action.attacker, rules.battle, random);
}
