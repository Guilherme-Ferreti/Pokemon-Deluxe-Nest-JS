import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import { NotAWildBattleException } from '../exceptions/not-a-wild-battle.exception.js';
import { Side } from '../types/side.enum.js';
import { finishTurn } from './play-turn.js';
import { chooseOpponentMove } from './steps/turn/choose-opponent-move.js';
import { ensureBattleIsReady } from './steps/turn/ensure-battle-is-ready.js';
import type { Turn } from './turn.js';

export function ensureBallCanBeThrown(turn: Turn) {
  if (turn.battle.type !== BattleType.Wild) throw new NotAWildBattleException();

  ensureBattleIsReady(turn);
}

export function throwBall(
  turn: Turn,
  ballName: string,
  catchChance: number,
): BattleStatus {
  const article = /^[aeiou]/i.test(ballName) ? 'an' : 'a';

  turn.log(BattleLogKind.Event, `You threw ${article} ${ballName}!`);

  if (turn.random.chance(catchChance)) {
    const name = turn.pokemonName(turn.active(Side.Opponent));

    turn.log(BattleLogKind.Result, `Gotcha! ${name} was caught!`);

    return BattleStatus.Caught;
  }

  turn.log(BattleLogKind.Event, 'Oh no! The Pokémon broke free!');
  chooseOpponentMove(turn);

  return finishTurn(turn);
}
