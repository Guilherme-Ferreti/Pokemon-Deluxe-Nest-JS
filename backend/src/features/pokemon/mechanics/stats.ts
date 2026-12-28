import type gameConfig from '../../../config/game.config.js';

type PokemonConfig = ReturnType<typeof gameConfig>['pokemon'];

interface PokemonStrength {
  level: number;
  boost: number;
  isShiny: boolean;
}

const roundToCents = (value: number) => Math.round(value * 100) / 100;

const boostMultiplier = (boost: number) => 1 + boost / 100;

function baseStats(level: number, { stats, maxLevel }: PokemonConfig) {
  const levelFactor = level + stats.levelBonus;

  return {
    hp: (stats.maxLevelHp * levelFactor) / (maxLevel + stats.levelBonus),
    attack: levelFactor / stats.damageScale,
    damageTaken: 1,
  };
}

/** Each stat with the parts that make it up: level, boost and shine. */
export function describeStats(
  { level, boost, isShiny }: PokemonStrength,
  config: PokemonConfig,
) {
  const base = baseStats(level, config);
  const multiplier = boostMultiplier(boost);

  const describe = (
    baseValue: number,
    boostPart: number,
    shinyPart: number,
    round: (value: number) => number,
  ) => ({
    value: round(baseValue * boostPart * (isShiny ? shinyPart : 1)),
    base: round(baseValue),
    boostMultiplier: roundToCents(boostPart),
    shinyMultiplier: isShiny ? shinyPart : null,
  });

  return {
    hp: describe(
      base.hp,
      multiplier,
      config.stats.shinyHpMultiplier,
      Math.round,
    ),
    attack: describe(
      base.attack,
      multiplier,
      config.stats.shinyDamageDoneMultiplier,
      roundToCents,
    ),
    damageTaken: describe(
      base.damageTaken,
      1 / multiplier,
      config.stats.shinyDamageTakenMultiplier,
      roundToCents,
    ),
  };
}
