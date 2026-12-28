import type { Area } from '../../../common/types/area.enum.js';
import type { PokemonType } from '../../../common/types/pokemon-type.enum.js';

export interface WildCatch {
  types: PokemonType[];
  area: Area | null;
  level: number;
  isShiny: boolean;
  isLegendary: boolean;
}

export class PokemonCaughtEvent {
  constructor(
    readonly userId: string,
    readonly wildCatch: WildCatch,
  ) {}
}
