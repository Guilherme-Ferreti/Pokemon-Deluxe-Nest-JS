import type { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { applyEndOfTurnDamage } from './steps/turn/apply-end-of-turn-damage.js';
import { chooseOpponentMove } from './steps/turn/choose-opponent-move.js';
import { choosePlayerMove } from './steps/turn/choose-player-move.js';
import { creditOpponentKnockout } from './steps/turn/credit-opponent-knockout.js';
import { endTurn } from './steps/turn/end-turn.js';
import { ensureBattleIsReady } from './steps/turn/ensure-battle-is-ready.js';
import { ensureSwitchIsAllowed } from './steps/turn/ensure-switch-is-allowed.js';
import { rollTurnOrder } from './steps/turn/roll-turn-order.js';
import { sendOutNextOpponent } from './steps/turn/send-out-next-opponent.js';
import { switchPlayerPokemon } from './steps/turn/switch-player-pokemon.js';
import { takeActions } from './steps/turn/take-actions.js';
import type { Turn } from './turn.js';

export function playMove(turn: Turn, moveSlot: number): BattleStatus {
  ensureBattleIsReady(turn);
  choosePlayerMove(turn, moveSlot);
  chooseOpponentMove(turn);
  rollTurnOrder(turn);

  return finishTurn(turn);
}

export function playSwitch(turn: Turn, combatantIndex: number): BattleStatus {
  ensureBattleIsReady(turn);
  ensureSwitchIsAllowed(turn, combatantIndex);
  switchPlayerPokemon(turn, combatantIndex);
  chooseOpponentMove(turn);

  return finishTurn(turn);
}

export function finishTurn(turn: Turn): BattleStatus {
  takeActions(turn);
  applyEndOfTurnDamage(turn);
  creditOpponentKnockout(turn);
  sendOutNextOpponent(turn);

  return endTurn(turn);
}
