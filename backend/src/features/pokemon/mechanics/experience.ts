import type gameConfig from '../../../config/game.config.js';

type PokemonConfig = ReturnType<typeof gameConfig>['pokemon'];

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
