import type { Area } from './area.enum.js';
import type { PokemonType } from './pokemon-type.enum.js';

export interface MissionGoalParameters {
  type?: PokemonType;
  area?: Area;
  level?: number;
}
