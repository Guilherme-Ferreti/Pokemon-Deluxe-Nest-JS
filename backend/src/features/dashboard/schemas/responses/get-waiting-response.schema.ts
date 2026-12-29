import z from 'zod';
import { BattleType } from '../../../../common/types/battle-type.enum.js';
import { displayName } from '../../../pokemon/mechanics/appearance.js';

const pokemonSchema = z
  .object({ isShiny: z.boolean(), species: z.object({ name: z.string() }) })
  .transform(({ isShiny, species }) => displayName(species.name, isShiny));

export const getWaitingResponseSchema = z.object({
  isNewPlayer: z.boolean(),
  battle: z
    .object({
      type: z.enum(BattleType),
      trainerName: z.string().nullable(),
      opponent: pokemonSchema,
    })
    .transform(({ type, trainerName, opponent }) => ({
      type,
      opponentName: trainerName ?? opponent,
    }))
    .nullable(),
  eggsToHatch: z.number(),
  pokemonToCatch: z.number(),
  rewardsToClaim: z.number(),
  listingsWithOffers: z.array(
    z
      .object({
        id: z.string(),
        pokemon: pokemonSchema,
        pendingOfferCount: z.number(),
        offers: z
          .array(z.object({ user: z.object({ username: z.string() }) }))
          .min(1),
      })
      .transform(({ id, pokemon, pendingOfferCount, offers }) => ({
        id,
        pokemonName: pokemon,
        offerCount: pendingOfferCount,
        latestOffererUsername: offers[0].user.username,
      })),
  ),
  towerFloor: z.number().nullable(),
});
