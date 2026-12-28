import type {
  BattleSide,
  BattleState,
  Combatant,
} from '../../../common/schemas/battle-state.schema.js';
import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import type { Random } from '../../../common/utils/random.js';
import type { Battle } from '../../../database/schemas/battles.schema.js';
import { displayName } from '../../pokemon/mechanics/appearance.js';
import { isFainted } from '../mechanics/combatants.js';
import type { ActionOutcome } from '../types/action-outcome.enum.js';
import type { BattleMove, BattleSpecies, GameRules } from '../types/battle.js';
import { Side } from '../types/side.enum.js';

export interface TurnContext {
  battle: Pick<Battle, 'type' | 'status' | 'state'>;
  moves: BattleMove[];
  species: BattleSpecies[];
  rules: GameRules;
  random: Random;
}

export class Turn {
  readonly battle: TurnContext['battle'];
  readonly state: BattleState;
  readonly rules: GameRules;
  readonly random: Random;
  readonly chosenMoves: Partial<Record<Side, BattleMove>> = {};
  readonly outcomes: Partial<Record<Side, ActionOutcome>> = {};
  order = [Side.Player, Side.Opponent];

  private readonly moves: BattleMove[];
  private readonly species: BattleSpecies[];

  constructor({ battle, moves, species, rules, random }: TurnContext) {
    this.battle = battle;
    this.state = structuredClone(battle.state);
    this.moves = moves;
    this.species = species;
    this.rules = rules;
    this.random = random;
  }

  side(side: Side): BattleSide {
    return side === Side.Player
      ? this.state.playerSide
      : this.state.opponentSide;
  }

  active(side: Side): Combatant {
    const { combatants, activeIndex } = this.side(side);

    return combatants[activeIndex];
  }

  sendOut(side: Side, combatantIndex: number) {
    this.side(side).activeIndex = combatantIndex;
    this.active(side).hasEnteredField = true;
  }

  findMove(id: string): BattleMove {
    const move = this.moves.find((loaded) => loaded.id === id);

    if (!move) throw new Error(`Move ${id} was not loaded.`);

    return move;
  }

  speciesOf({ speciesId }: Combatant): BattleSpecies {
    const species = this.species.find(({ id }) => id === speciesId);

    if (!species) throw new Error(`Species ${speciesId} was not loaded.`);

    return species;
  }

  pokemonName(combatant: Combatant): string {
    return displayName(this.speciesOf(combatant).name, combatant.isShiny);
  }

  nameOf(side: Side, position: 'start' | 'middle' = 'start'): string {
    const name = this.pokemonName(this.active(side));

    if (side === Side.Player || this.battle.type !== BattleType.Wild) {
      return name;
    }

    return `${position === 'start' ? 'The' : 'the'} wild ${name}`;
  }

  damage(side: Side, amount: number): number {
    const combatant = this.active(side);
    const hpLost = Math.min(amount, combatant.currentHp);

    combatant.currentHp -= hpLost;

    return hpLost;
  }

  log(kind: BattleLogKind, text: string, moveName: string | null = null) {
    this.state.log.push({ turn: this.state.turn, kind, text, moveName });
  }

  logInLastTurn(kind: BattleLogKind, text: string) {
    this.state.log.push({
      turn: this.state.turn - 1,
      kind,
      text,
      moveName: null,
    });
  }

  logDamage(hpLost: number) {
    this.log(
      BattleLogKind.Damage,
      `It dealt ${hpLost.toLocaleString('en-US')} HP damage.`,
    );
  }

  logIfFainted(side: Side) {
    if (isFainted(this.active(side))) {
      this.log(BattleLogKind.Event, `${this.nameOf(side)} fainted!`);
    }
  }
}
