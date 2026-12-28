import type {
  BattleState,
  Combatant,
} from '../../../common/schemas/battle-state.schema.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import {
  experienceForDefeating,
  type ExperienceConfig,
} from '../../pokemon/mechanics/experience.js';
import { isFainted } from './combatants.js';

export interface EarnedExperience {
  combatantIndex: number;
  amount: number;
  isFromExperienceShare: boolean;
}

interface EndedBattle {
  type: BattleType;
  status: BattleStatus;
  state: BattleState;
}

export function earnedExperience(
  battle: EndedBattle,
  config: ExperienceConfig,
): EarnedExperience[] {
  return indexedCombatants(battle.state)
    .filter(({ combatant }) => combatant.hasEnteredField)
    .map(({ combatant, combatantIndex }) => ({
      combatantIndex,
      amount: experienceFor(combatant, battle, config, combatantIndex),
      isFromExperienceShare: false,
    }));
}

export function sharedExperience(
  battle: EndedBattle,
  config: ExperienceConfig,
): EarnedExperience[] {
  if (battle.type === BattleType.BattleTower) return [];

  return indexedCombatants(battle.state)
    .filter(({ combatant }) => !combatant.hasEnteredField)
    .map(({ combatant, combatantIndex }) => ({
      combatantIndex,
      amount: Math.floor(
        experienceFor(combatant, battle, config) * config.xpShareRatio,
      ),
      isFromExperienceShare: true,
    }))
    .filter(({ amount }) => amount > 0);
}

const indexedCombatants = ({ playerSide }: BattleState) =>
  playerSide.combatants.map((combatant, combatantIndex) => ({
    combatant,
    combatantIndex,
  }));

function experienceFor(
  { level }: Combatant,
  { type, status, state }: EndedBattle,
  config: ExperienceConfig,
  combatantIndex?: number,
): number {
  const { playerSide, opponentSide } = state;

  return opponentSide.combatants
    .map((opponent, index) => {
      const isCaught =
        status === BattleStatus.Caught && index === opponentSide.activeIndex;

      if (!isFainted(opponent) && !isCaught) return 0;

      const defeatedBy = isCaught
        ? playerSide.activeIndex
        : opponent.knockedOutBy;

      return experienceForDefeating(
        {
          opponentLevel: opponent.level,
          level,
          battleType: type,
          isKnockout: defeatedBy === combatantIndex,
        },
        config,
      );
    })
    .reduce((total, amount) => total + amount, 0);
}
