import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { desc, eq } from 'drizzle-orm';
import { captureFeedEntries } from '../../../database/schemas/capture-feed-entries.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database } from '../../../database/types.js';

@Injectable()
export class CapturesListLatestService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  listLatestCaptures(limit: number) {
    return this.db
      .select({
        id: captureFeedEntries.id,
        level: captureFeedEntries.level,
        isShiny: captureFeedEntries.isShiny,
        source: captureFeedEntries.source,
        createdAt: captureFeedEntries.createdAt,
        user: { id: users.id, name: users.name },
        species: { name: species.name, portraits: species.portraits },
      })
      .from(captureFeedEntries)
      .innerJoin(users, eq(users.id, captureFeedEntries.userId))
      .innerJoin(species, eq(species.id, captureFeedEntries.speciesId))
      .orderBy(desc(captureFeedEntries.createdAt), desc(captureFeedEntries.id))
      .limit(limit);
  }
}
