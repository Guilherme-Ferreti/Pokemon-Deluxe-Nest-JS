import type {
  BattleState,
  Combatant,
} from '../../../../../src/common/schemas/battle-state.schema.js';
import { BattleStatus } from '../../../../../src/common/types/battle-status.enum.js';
import { BattleType } from '../../../../../src/common/types/battle-type.enum.js';
import { PokemonGender } from '../../../../../src/common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import { SpeciesTrait } from '../../../../../src/common/types/species-trait.enum.js';
import gameConfig from '../../../../../src/config/game.config.js';
import { Turn } from '../../../../../src/features/battle/engine/turn.js';
import type {
  BattleMove,
  BattleSpecies,
} from '../../../../../src/features/battle/types/battle.js';
import { type ScriptedRandom, scriptedRandom } from './scripted-random.js';

export const rules = gameConfig();

export const buildMove = (move: Partial<BattleMove> = {}): BattleMove => ({
  id: move.name ?? 'Tackle',
  name: 'Tackle',
  type: PokemonType.Normal,
  power: 40,
  accuracy: 100,
  ailment: null,
  ailmentChance: null,
  flinchChance: null,
  minHits: null,
  maxHits: null,
  isZMove: false,
  isDynamaxMove: false,
  ...move,
});

export const buildCombatant = (
  combatant: Partial<Combatant> = {},
): Combatant => ({
  pokemonId: null,
  speciesId: 'Pidgey',
  level: 50,
  boost: 0,
  isShiny: false,
  gender: PokemonGender.Male,
  types: [PokemonType.Normal, PokemonType.Flying],
  moveIds: ['Tackle'],
  maxHp: 218,
  currentHp: combatant.maxHp ?? 218,
  ailment: null,
  ailmentTurnsLeft: 0,
  confusionTurnsLeft: 0,
  hasEnteredField: true,
  usedOncePerBattleMoveIds: [],
  knockedOutBy: null,
  ...combatant,
});

export const pikachu = (combatant: Partial<Combatant> = {}) =>
  buildCombatant({
    pokemonId: 'pokemon-1',
    speciesId: 'Pikachu',
    types: [PokemonType.Electric],
    ...combatant,
  });

export const eevee = (combatant: Partial<Combatant> = {}) =>
  buildCombatant({
    pokemonId: 'pokemon-2',
    speciesId: 'Eevee',
    types: [PokemonType.Normal],
    hasEnteredField: false,
    ...combatant,
  });

export const pidgey = buildCombatant;

export const buildState = (state: Partial<BattleState> = {}): BattleState => ({
  turn: 1,
  playerSide: { combatants: [pikachu()], activeIndex: 0 },
  opponentSide: { combatants: [pidgey()], activeIndex: 0 },
  isAwaitingSendOut: false,
  log: [],
  experienceGains: [],
  area: null,
  caughtPokemonId: null,
  trainer: null,
  healsAfter: true,
  ...state,
});

const species = (name: string, traits: SpeciesTrait[] = []): BattleSpecies => ({
  id: name,
  name,
  traits,
});

export const tackle = buildMove();
export const growl = buildMove({ name: 'Growl', power: null });
export const thunderShock = buildMove({
  name: 'Thunder Shock',
  type: PokemonType.Electric,
});

interface TurnSetup {
  player?: Partial<Combatant>;
  opponent?: Partial<Combatant>;
  state?: Partial<BattleState>;
  moves?: BattleMove[];
  rolls?: unknown[];
  type?: BattleType;
  status?: BattleStatus;
}

export function buildTurn({
  player,
  opponent,
  state,
  moves = [],
  rolls = [],
  type = BattleType.Wild,
  status = BattleStatus.Ongoing,
}: TurnSetup): Turn & { random: ScriptedRandom } {
  const random = scriptedRandom(rolls);

  const turn = new Turn({
    battle: {
      type,
      status,
      state: buildState({
        playerSide: { combatants: [pikachu(player)], activeIndex: 0 },
        opponentSide: { combatants: [pidgey(opponent)], activeIndex: 0 },
        ...state,
      }),
    },
    moves: [tackle, growl, thunderShock, ...moves],
    species: [
      species('Pikachu'),
      species('Eevee'),
      species('Pidgey'),
      species('Spearow'),
      species('Gastly'),
      species('Charizard', [SpeciesTrait.Gmax]),
    ],
    rules,
    random,
  });

  return Object.assign(turn, { random });
}

export const logOf = (turn: Turn) =>
  turn.state.log.map(({ kind, text }) => `${kind}: ${text}`);
