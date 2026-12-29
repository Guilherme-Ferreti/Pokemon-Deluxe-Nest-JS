import z from 'zod';
import { pokemonSchema } from '../../../../database/schemas/pokemon.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayName,
  displayPortrait,
} from '../../../pokemon/mechanics/appearance.js';

export const tradeablePokemonSchema = pokemonSchema
  .pick({
    id: true,
    gender: true,
    isShiny: true,
    level: true,
    boost: true,
    isLocked: true,
    isOnTradeHold: true,
  })
  .extend({
    isLastInParty: z.boolean(),
    isInBattle: z.boolean(),
    isInTowerRun: z.boolean(),
    species: speciesSchema.pick({ name: true, types: true, portraits: true }),
  })
  .transform(({ isShiny, species, ...rest }) => ({
    ...rest,
    name: displayName(species.name, isShiny),
    portrait: displayPortrait(species.portraits, isShiny),
    types: species.types,
  }));
