import { Area } from '../../../common/types/area.enum.js';
import { PokemonType } from '../../../common/types/pokemon-type.enum.js';

export const AREA_TYPES: Record<Area, [PokemonType, PokemonType]> = {
  [Area.Meadow]: [PokemonType.Normal, PokemonType.Fairy],
  [Area.Forest]: [PokemonType.Grass, PokemonType.Bug],
  [Area.Coast]: [PokemonType.Water, PokemonType.Flying],
  [Area.Volcano]: [PokemonType.Fire, PokemonType.Ground],
  [Area.PowerPlant]: [PokemonType.Electric, PokemonType.Steel],
  [Area.Cave]: [PokemonType.Rock, PokemonType.Fighting],
  [Area.SnowyPeak]: [PokemonType.Ice, PokemonType.Dragon],
  [Area.HauntedTower]: [PokemonType.Ghost, PokemonType.Dark],
  [Area.AncientRuins]: [PokemonType.Psychic, PokemonType.Poison],
};
