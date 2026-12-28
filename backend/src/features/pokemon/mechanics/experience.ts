import type { BattleType } from '../../../common/types/battle-type.enum.js';
import type gameConfig from '../../../config/game.config.js';

type GameConfig = ReturnType<typeof gameConfig>;
type PokemonConfig = GameConfig['pokemon'];

export type ExperienceConfig = GameConfig['experience'];

/** XP gained since the current level, or null at the max level. */
export function experienceProgress(
  { level, experience }: { level: number; experience: number },
  { maxLevel, experiencePerLevel }: PokemonConfig,
) {
  if (level >= maxLevel) return null;

  return {
    current: experience - level * experiencePerLevel,
    needed: experiencePerLevel,
  };
}

interface Defeat {
  opponentLevel: number;
  level: number;
  battleType: BattleType;
  isKnockout: boolean;
}

export function experienceForDefeating(
  { opponentLevel, level, battleType, isKnockout }: Defeat,
  config: ExperienceConfig,
): number {
  const ratio = Math.max(
    config.minRatio,
    Math.min(config.maxRatio, opponentLevel / level),
  );

  return Math.floor(
    config.base *
      ratio *
      config.battleBonuses[battleType] *
      (isKnockout ? config.knockoutMultiplier : 1),
  );
}

export function gainExperience(
  current: number,
  gained: number,
  { maxLevel, experiencePerLevel }: PokemonConfig,
) {
  const max = maxLevel * experiencePerLevel;
  const experience = Math.max(current, Math.min(current + gained, max));

  return {
    experience,
    level: Math.min(maxLevel, Math.floor(experience / experiencePerLevel)),
  };
}
