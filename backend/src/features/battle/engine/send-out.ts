import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleNotAwaitingSendOutException } from '../exceptions/battle-not-awaiting-send-out.exception.js';
import { Side } from '../types/side.enum.js';
import {
  ensureCanBattle,
  findPlayerCombatant,
} from './steps/turn/player-combatants.js';
import type { Turn } from './turn.js';

export function sendOut(turn: Turn, combatantIndex: number): BattleStatus {
  const { battle, state } = turn;

  if (battle.status !== BattleStatus.Ongoing || !state.isAwaitingSendOut) {
    throw new BattleNotAwaitingSendOutException();
  }

  ensureCanBattle(turn, findPlayerCombatant(turn, combatantIndex));

  turn.sendOut(Side.Player, combatantIndex);
  state.isAwaitingSendOut = false;

  turn.logInLastTurn(BattleLogKind.Event, `Go! ${turn.nameOf(Side.Player)}!`);

  return BattleStatus.Ongoing;
}
