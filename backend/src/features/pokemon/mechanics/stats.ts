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

/** How much the boost and the shine change each stat. */
export function statMultipliers(
  { boost, isShiny }: Pick<PokemonStrength, 'boost' | 'isShiny'>,
  { stats }: PokemonConfig,
) {
  const multiplier = boostMultiplier(boost);

  return {
    hp: multiplier * (isShiny ? stats.shinyHpMultiplier : 1),
    attack: multiplier * (isShiny ? stats.shinyDamageDoneMultiplier : 1),
    damageTaken: (isShiny ? stats.shinyDamageTakenMultiplier : 1) / multiplier,
  };
}

/** The exact stats, to be used in calculations. */
export function calculateStats(
  pokemon: PokemonStrength,
  config: PokemonConfig,
) {
  const base = baseStats(pokemon.level, config);
  const multipliers = statMultipliers(pokemon, config);

  return {
    hp: Math.round(base.hp * multipliers.hp),
    attack: base.attack * multipliers.attack,
    damageTaken: base.damageTaken * multipliers.damageTaken,
  };
}

/** Each stat, rounded, with the parts that make it up: level, boost and shine. */
export function describeStats(pokemon: PokemonStrength, config: PokemonConfig) {
  const stats = calculateStats(pokemon, config);
  const base = baseStats(pokemon.level, config);
  const multiplier = boostMultiplier(pokemon.boost);

  const describe = (
    value: number,
    baseValue: number,
    boostPart: number,
    shinyPart: number,
    round: (value: number) => number,
  ) => ({
    value: round(value),
    base: round(baseValue),
    boostMultiplier: roundToCents(boostPart),
    shinyMultiplier: pokemon.isShiny ? shinyPart : null,
  });

  return {
    hp: describe(
      stats.hp,
      base.hp,
      multiplier,
      config.stats.shinyHpMultiplier,
      Math.round,
    ),
    attack: describe(
      stats.attack,
      base.attack,
      multiplier,
      config.stats.shinyDamageDoneMultiplier,
      roundToCents,
    ),
    damageTaken: describe(
      stats.damageTaken,
      base.damageTaken,
      1 / multiplier,
      config.stats.shinyDamageTakenMultiplier,
      roundToCents,
    ),
  };
}
