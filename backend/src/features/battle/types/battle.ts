import type gameConfig from '../../../config/game.config.js';
import type { Move } from '../../../database/schemas/moves.schema.js';
import type { Species } from '../../../database/schemas/species.schema.js';

export type GameRules = Pick<
  ReturnType<typeof gameConfig>,
  'battle' | 'pokemon'
>;

export type BattleRules = GameRules['battle'];

export type CatchRules = ReturnType<typeof gameConfig>['catching'];

export type BattleMove = Pick<
  Move,
  | 'id'
  | 'name'
  | 'type'
  | 'power'
  | 'accuracy'
  | 'ailment'
  | 'ailmentChance'
  | 'flinchChance'
  | 'minHits'
  | 'maxHits'
  | 'isZMove'
  | 'isDynamaxMove'
>;

export type BattleSpecies = Pick<Species, 'id' | 'name' | 'traits'>;
