import { and, eq, gte, ne, or, sql } from 'drizzle-orm';
import { randomInt } from 'node:crypto';
import { CatchSource } from '../../common/types/catch-source.enum.js';
import gameConfig from '../../config/game.config.js';
import { captureFeedEntries } from '../schemas/capture-feed-entries.schema.js';
import { pokemon } from '../schemas/pokemon.schema.js';
import { DAY_IN_MS, fromNow, MINUTE_IN_MS } from './seeder.helpers.js';
import type { SeedDatabase } from './seeder.types.js';

const CAPTURE_COUNT = 15;

/** Notable Pokémon of the other players show as caught in the last days. */
export async function run(db: SeedDatabase, testUserId: string) {
  const caught = await db
    .select({
      userId: pokemon.userId,
      speciesId: pokemon.speciesId,
      level: pokemon.level,
      isShiny: pokemon.isShiny,
    })
    .from(pokemon)
    .where(
      and(
        ne(pokemon.userId, testUserId),
        or(
          eq(pokemon.isShiny, true),
          gte(pokemon.level, gameConfig().social.notableLevel),
        ),
      ),
    )
    .orderBy(sql`random()`)
    .limit(CAPTURE_COUNT);

  await db.insert(captureFeedEntries).values(
    caught.map((capture) => ({
      ...capture,
      source: CatchSource.Wild,
      createdAt: fromNow(-randomInt(MINUTE_IN_MS, 3 * DAY_IN_MS)),
    })),
  );
}
