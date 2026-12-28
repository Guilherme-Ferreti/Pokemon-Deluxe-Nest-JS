import { BattleLogKind } from '../../../../../common/types/battle-log-kind.enum.js';
import { typeMultiplier } from '../../../../pokemon/mechanics/type-effectiveness.js';
import { isFainted } from '../../../mechanics/combatants.js';
import { hitDamage } from '../../../mechanics/damage.js';
import { ActionOutcome } from '../../../types/action-outcome.enum.js';
import type { TurnAction } from '../../turn-action.js';

export function dealHits(action: TurnAction) {
  const { turn, move, defender, defendingSide, moveRoll } = action;

  if (move.power === null) return;

  const { hpLost, landedHits } = landHits(action);

  logEffectiveness(action);

  if (moveRoll.hits.length > 1) {
    turn.log(
      BattleLogKind.Detail,
      landedHits === 1 ? 'It hit once!' : `It hit ${landedHits} times!`,
    );
  }

  turn.logDamage(hpLost);
  turn.logIfFainted(defendingSide);

  if (isFainted(defender)) return ActionOutcome.KnockedOut;
}

function landHits(action: TurnAction) {
  const { turn, move, attacker, defender, defendingSide, moveRoll } = action;
  let hpLost = 0;
  let landedHits = 0;

  for (const hit of moveRoll.hits) {
    if (isFainted(defender)) break;
    if (hit.isCritical) turn.log(BattleLogKind.Detail, 'A critical hit!');

    hpLost += turn.damage(
      defendingSide,
      hitDamage(attacker, defender, move, hit, turn.rules),
    );
    landedHits++;
  }

  return { hpLost, landedHits };
}

function logEffectiveness({ turn, move, defender }: TurnAction) {
  const multiplier = typeMultiplier(move.type, defender.types);

  if (multiplier > 1) turn.log(BattleLogKind.Detail, "It's super effective!");
  if (multiplier < 1) {
    turn.log(BattleLogKind.Detail, "It's not very effective...");
  }
}
