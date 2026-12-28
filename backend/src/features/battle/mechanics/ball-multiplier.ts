import type { Combatant } from '../../../common/schemas/battle-state.schema.js';
import { Ailment } from '../../../common/types/ailment.enum.js';
import { Area } from '../../../common/types/area.enum.js';
import { PokemonGender } from '../../../common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../common/types/pokemon-type.enum.js';
import type { Pokeball } from '../../../database/schemas/pokeballs.schema.js';
import type { CatchRules } from '../types/battle.js';

export type ThrownBall = Pick<Pokeball, 'slug' | 'catchRateMultiplier'>;

export interface CatchContext {
  turn: number;
  area: Area | null;
  isNight: boolean;
  wild: Combatant;
  active: Combatant;
  isUltraBeast: boolean;
  evolvesWithMoonStone: boolean;
  ownsSpecies: boolean;
}

export const isGuaranteed = ({ slug }: Pick<ThrownBall, 'slug'>) =>
  slug === 'master-ball';

export const ballMultiplier = (
  { slug, catchRateMultiplier }: ThrownBall,
  context: CatchContext,
  rules: CatchRules,
): number => conditionMultiplier(slug, context, rules) ?? catchRateMultiplier;

function conditionMultiplier(
  slug: string,
  context: CatchContext,
  rules: CatchRules,
): number | null {
  const { turn, area, wild, active } = context;

  const when = (applies: boolean, multiplier: number) =>
    applies ? multiplier : null;

  switch (slug) {
    case 'quick-ball':
      return when(turn === 1, 5);
    case 'timer-ball':
      return Math.min(4, (10 + 3 * (turn - 1)) / 10);
    case 'repeat-ball':
      return when(context.ownsSpecies, 3.5);
    case 'nest-ball':
      return nestBallMultiplier(wild.level, rules);
    case 'level-ball':
      return levelBallMultiplier(active.level, wild.level);
    case 'dusk-ball':
      return when(context.isNight || area === Area.Cave, 3);
    case 'dream-ball':
      return when(wild.ailment === Ailment.Sleep, 4);
    case 'love-ball':
      return when(areLoveBallMatch(wild, active), 8);
    case 'moon-ball':
      return when(context.evolvesWithMoonStone, 4);
    case 'net-ball':
      return when(hasAnyType(wild, PokemonType.Bug, PokemonType.Grass), 3.5);
    case 'lure-ball':
      return when(hasAnyType(wild, PokemonType.Water), 3.5);
    case 'dive-ball':
      return when(area === Area.Coast, 3.5);
    case 'heavy-ball':
      return when(
        hasAnyType(
          wild,
          PokemonType.Rock,
          PokemonType.Steel,
          PokemonType.Ground,
        ),
        3.5,
      );
    case 'fast-ball':
      return when(
        hasAnyType(wild, PokemonType.Electric, PokemonType.Flying),
        3.5,
      );
    case 'beast-ball':
      return when(context.isUltraBeast, 5);
    default:
      return null;
  }
}

function nestBallMultiplier(
  wildLevel: number,
  { nestBallMax, nestBallUntilLevel }: CatchRules,
) {
  const multiplier = 1 + (nestBallUntilLevel - wildLevel) / 9;

  return Math.max(1, Math.min(nestBallMax, multiplier));
}

function levelBallMultiplier(activeLevel: number, wildLevel: number) {
  if (activeLevel >= wildLevel * 4) return 8;
  if (activeLevel >= wildLevel * 2) return 4;

  return activeLevel > wildLevel ? 2 : 1;
}

const areLoveBallMatch = (wild: Combatant, active: Combatant) =>
  wild.speciesId === active.speciesId &&
  wild.gender !== active.gender &&
  ![wild.gender, active.gender].includes(PokemonGender.Genderless);

const hasAnyType = ({ types }: Combatant, ...wanted: PokemonType[]) =>
  types.some((type) => wanted.includes(type));
