import { pokemonSchema } from '../../../../database/schemas/pokemon.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayName,
  displayPortrait,
} from '../../../pokemon/mechanics/appearance.js';

export const towerPokemonSchema = pokemonSchema
  .pick({ id: true, gender: true, isShiny: true, level: true })
  .extend({ species: speciesSchema.pick({ name: true, portraits: true }) })
  .transform(({ isShiny, species, ...rest }) => ({
    ...rest,
    name: displayName(species.name, isShiny),
    portrait: displayPortrait(species.portraits, isShiny),
  }));
