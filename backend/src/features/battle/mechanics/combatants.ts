import type {
  BattleSide,
  Combatant,
} from '../../../common/schemas/battle-state.schema.js';
import type gameConfig from '../../../config/game.config.js';
import type { Species } from '../../../database/schemas/species.schema.js';
import { calculateStats } from '../../pokemon/mechanics/stats.js';

type PokemonConfig = ReturnType<typeof gameConfig>['pokemon'];

export const isFainted = ({ currentHp }: Pick<Combatant, 'currentHp'>) =>
  currentHp === 0;

export const hasCombatantsLeft = ({ combatants }: BattleSide) =>
  combatants.some((combatant) => !isFainted(combatant));

export interface CombatantInput extends Pick<
  Combatant,
  'pokemonId' | 'level' | 'boost' | 'isShiny' | 'gender' | 'moveIds'
> {
  species: Pick<Species, 'id' | 'types'>;
}

export function createCombatant(
  { species, ...pokemon }: CombatantInput,
  config: PokemonConfig,
): Combatant {
  const { hp } = calculateStats(pokemon, config);

  return {
    ...pokemon,
    speciesId: species.id,
    types: species.types,
    maxHp: hp,
    currentHp: hp,
    ...readyForBattle(),
  };
}

export const readyForBattle = () => ({
  ailment: null,
  ailmentTurnsLeft: 0,
  confusionTurnsLeft: 0,
  hasEnteredField: false,
  usedOncePerBattleMoveIds: [],
  knockedOutBy: null,
});

export function createSide(combatants: Combatant[]): BattleSide {
  const activeIndex = combatants.findIndex(
    (combatant) => !isFainted(combatant),
  );

  if (activeIndex === -1) throw new Error('A side needs a Pokémon with HP.');

  return {
    combatants: combatants.with(activeIndex, {
      ...combatants[activeIndex],
      hasEnteredField: true,
    }),
    activeIndex,
  };
}
