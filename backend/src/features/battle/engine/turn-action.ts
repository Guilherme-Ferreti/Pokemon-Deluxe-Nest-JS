import type { Combatant } from '../../../common/schemas/battle-state.schema.js';
import type { MoveRoll } from '../mechanics/move-roll.js';
import type { ActionBlocker } from '../types/action-blocker.enum.js';
import type { ActionOutcome } from '../types/action-outcome.enum.js';
import type { BattleMove } from '../types/battle.js';
import { Side } from '../types/side.enum.js';
import type { Turn } from './turn.js';

export type ActionStep = (action: TurnAction) => ActionOutcome | void;

export class TurnAction {
  readonly defendingSide: Side;
  readonly attacker: Combatant;
  readonly defender: Combatant;
  blocker: ActionBlocker | null = null;
  isConfused = false;

  private roll?: MoveRoll;

  constructor(
    readonly turn: Turn,
    readonly side: Side,
    readonly move: BattleMove,
  ) {
    this.defendingSide = side === Side.Player ? Side.Opponent : Side.Player;
    this.attacker = turn.active(side);
    this.defender = turn.active(this.defendingSide);
  }

  get moveRoll(): MoveRoll {
    if (!this.roll) throw new Error('The move must be rolled first.');

    return this.roll;
  }

  set moveRoll(roll: MoveRoll) {
    this.roll = roll;
  }
}
