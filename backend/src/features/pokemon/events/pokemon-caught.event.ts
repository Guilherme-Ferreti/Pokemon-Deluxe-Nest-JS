import type { Area } from '../../../common/types/area.enum.js';
import type { PokemonType } from '../../../common/types/pokemon-type.enum.js';
import type { Capture } from './capture.js';

export interface WildCatch extends Capture {
  types: PokemonType[];
  area: Area | null;
}

export class PokemonCaughtEvent {
  constructor(
    readonly userId: string,
    readonly wildCatch: WildCatch,
  ) {}
}
