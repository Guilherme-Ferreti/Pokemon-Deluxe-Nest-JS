import z from 'zod';
import { Region } from '../../../../common/types/region.enum.js';
import { marketListingSchema } from '../../../trading/schemas/responses/market-listing.schema.js';
import { pokedexPercentage } from '../../mechanics/pokedex-percentage.js';

export const getPlayerResponseSchema = z
  .object({
    id: z.string(),
    username: z.string(),
    createdAt: z.date(),
    isOwnProfile: z.boolean(),
    pokedexCount: z.number(),
    speciesCount: z.number(),
    shinyCount: z.number(),
    bestTowerFloor: z.number(),
    regions: z.array(
      z.object({
        region: z.enum(Region),
        badges: z.array(z.object({ name: z.string(), isEarned: z.boolean() })),
        hasBeatenEliteFour: z.boolean(),
        isChampion: z.boolean(),
      }),
    ),
    listings: z.array(marketListingSchema),
  })
  .transform(({ createdAt, ...rest }) => ({
    ...rest,
    joinedAt: createdAt,
    pokedexPercentage: pokedexPercentage(rest),
  }));
