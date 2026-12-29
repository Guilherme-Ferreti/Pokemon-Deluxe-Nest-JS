import z from 'zod';
import { paginated } from '../../../../common/schemas/paginated.schema.js';
import { moveSchema } from '../../../../database/schemas/moves.schema.js';
import { pokemonSchema } from '../../../../database/schemas/pokemon.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayFrontSprite,
  displayName,
} from '../../../pokemon/mechanics/appearance.js';

export const listPokemonResponseSchema = paginated(
  pokemonSchema
    .pick({
      id: true,
      gender: true,
      isShiny: true,
      level: true,
      experience: true,
      inParty: true,
      isOnTradeHold: true,
    })
    .extend({
      species: speciesSchema.pick({
        slug: true,
        name: true,
        types: true,
        sprites: true,
      }),
      moves: z.array(moveSchema.pick({ name: true })),
    })
    .transform(({ isShiny, species, ...rest }) => ({
      ...rest,
      name: displayName(species.name, isShiny),
      frontSprite: displayFrontSprite(species.sprites, rest.gender, isShiny),
      species: { slug: species.slug, types: species.types },
    })),
);
