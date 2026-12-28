import z from 'zod';
import { Area } from '../../../common/types/area.enum.js';
import { PokemonType } from '../../../common/types/pokemon-type.enum.js';
import { SpeciesTrait } from '../../../common/types/species-trait.enum.js';
import { encounterSchema } from '../../../database/schemas/encounters.schema.js';
import { speciesSchema } from '../../../database/schemas/species.schema.js';
import {
  displayFrontSprite,
  displayName,
} from '../../pokemon/mechanics/appearance.js';

const RARE_TRAITS = [SpeciesTrait.Mythical, SpeciesTrait.Legendary];

export const getAreaResponseSchema = z.object({
  slug: z.enum(Area),
  types: z.array(z.enum(PokemonType)),
  isBattleOngoing: z.boolean(),
  encounter: encounterSchema
    .pick({ level: true, gender: true, isShiny: true })
    .extend({
      species: speciesSchema.pick({
        name: true,
        types: true,
        sprites: true,
        traits: true,
      }),
    })
    .transform(({ species, ...rest }) => ({
      ...rest,
      name: displayName(species.name, rest.isShiny),
      sprite: displayFrontSprite(species.sprites, rest.gender, rest.isShiny),
      types: species.types,
      rareTrait:
        RARE_TRAITS.find((trait) => species.traits.includes(trait)) ?? null,
    }))
    .nullable(),
});
