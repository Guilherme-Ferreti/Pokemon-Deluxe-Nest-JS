import type {
  BattleState,
  Combatant,
  ExperienceGain,
} from '../../../common/schemas/battle-state.schema.js';
import type { TowerTeamMember } from '../../../common/types/tower-team-member.js';
import { readyForBattle } from './combatants.js';

export const towerCombatants = (team: TowerTeamMember[]): Combatant[] =>
  team.map((member) => ({
    pokemonId: member.pokemonId,
    speciesId: member.speciesId,
    level: member.level,
    boost: member.boost,
    isShiny: member.isShiny,
    gender: member.gender,
    types: member.types,
    moveIds: member.moveIds,
    maxHp: member.maxHp,
    currentHp: member.currentHp,
    ...readyForBattle(),
  }));

/** The damage carries over, and the XP is saved for the end of the run. */
export function teamAfterBattle(
  team: TowerTeamMember[],
  { playerSide, experienceGains }: BattleState,
): TowerTeamMember[] {
  return team.map((member) => {
    const index = combatantIndexOf(member, playerSide.combatants);

    const earned = experienceGains
      .filter(({ combatantIndex }) => combatantIndex === index)
      .reduce((total, gain) => total + gain.earnedExperience, 0);

    return {
      ...member,
      currentHp: playerSide.combatants[index].currentHp,
      savedExperience: member.savedExperience + earned,
    };
  });
}

export const healTeam = (team: TowerTeamMember[]): TowerTeamMember[] =>
  team.map((member) => ({ ...member, currentHp: member.maxHp }));

export const paidExperienceGains = (
  team: TowerTeamMember[],
  { playerSide }: BattleState,
): ExperienceGain[] =>
  team.flatMap((member) =>
    member.payment
      ? {
          ...member.payment,
          combatantIndex: combatantIndexOf(member, playerSide.combatants),
          isFromExperienceShare: false,
        }
      : [],
  );

function combatantIndexOf(
  { pokemonId }: TowerTeamMember,
  combatants: Combatant[],
) {
  const index = combatants.findIndex((one) => one.pokemonId === pokemonId);

  if (index === -1) throw new Error(`Pokémon ${pokemonId} is not in battle.`);

  return index;
}
