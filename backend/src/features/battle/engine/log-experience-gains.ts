import type { ExperienceGain } from '../../../common/schemas/battle-state.schema.js';
import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import type { Turn } from './turn.js';

export function logExperienceGains(turn: Turn) {
  for (const gain of turn.state.experienceGains) {
    if (gain.earnedExperience === 0 && !gain.isAtMaxLevel) continue;

    turn.log(BattleLogKind.Event, describeGain(turn, gain));
  }
}

function describeGain(turn: Turn, gain: ExperienceGain): string {
  const { combatants } = turn.state.playerSide;
  const name = turn.pokemonName(combatants[gain.combatantIndex]);

  if (gain.isAtMaxLevel) return `${name} is at the max level and gained no XP.`;

  const amount = gain.earnedExperience.toLocaleString('en-US');
  const source = gain.isFromExperienceShare ? ' via XP Share' : '';
  const levelUp =
    gain.levelAfter > gain.levelBefore
      ? ` and grew to level ${gain.levelAfter}`
      : '';

  return `${name} gained ${amount} XP${source}${levelUp}!`;
}
