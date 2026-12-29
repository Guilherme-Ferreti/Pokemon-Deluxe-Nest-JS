import z from 'zod';
import { paginated } from '../../../../common/schemas/paginated.schema.js';
import { pokedexPercentage } from '../../mechanics/pokedex-percentage.js';

export const listPlayersResponseSchema = paginated(
  z
    .object({
      id: z.string(),
      username: z.string(),
      createdAt: z.date(),
      pokedexCount: z.number(),
      speciesCount: z.number(),
    })
    .transform(({ id, username, createdAt, ...counts }) => ({
      id,
      username,
      joinedAt: createdAt,
      pokedexPercentage: pokedexPercentage(counts),
    })),
);
