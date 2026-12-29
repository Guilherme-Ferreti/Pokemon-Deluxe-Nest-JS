import z from 'zod';
import { PokemonGender } from '../../../../common/types/pokemon-gender.enum.js';
import { SpeciesTrait } from '../../../../common/types/species-trait.enum.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayFrontSprite,
  displayLevelRange,
  displayName,
  displayPortrait,
} from '../../../pokemon/mechanics/appearance.js';

const RARE_TRAITS = [SpeciesTrait.Mythical, SpeciesTrait.Legendary];

const wildEncounterSchema = z
  .object({
    kind: z.literal('pokemon'),
    level: z.number(),
    gender: z.enum(PokemonGender),
    isShiny: z.boolean(),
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
  }));

const trainerEncounterSchema = z
  .object({
    kind: z.literal('trainer'),
    name: z.string(),
    payout: z.number(),
    team: z.array(
      z.object({
        level: z.number(),
        isShiny: z.boolean(),
        species: speciesSchema.pick({ name: true, portraits: true }),
      }),
    ),
  })
  .transform(({ team, ...rest }) => ({
    ...rest,
    levelRange: displayLevelRange(team),
    team: team.map(({ species, isShiny }) => ({
      name: displayName(species.name, isShiny),
      portrait: displayPortrait(species.portraits, isShiny),
    })),
  }));

export const encounterResponseSchema = z.union([
  wildEncounterSchema,
  trainerEncounterSchema,
]);
