import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { desc, eq } from 'drizzle-orm';
import { captureFeedEntries } from '../../../../database/schemas/capture-feed-entries.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import { users } from '../../../../database/schemas/users.schema.js';
import type { Database } from '../../../../database/types.js';
import { ListLatestCapturesQuery } from './list-latest-captures.query.js';

@QueryHandler(ListLatestCapturesQuery)
export class ListLatestCapturesHandler implements IQueryHandler<ListLatestCapturesQuery> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ limit }: ListLatestCapturesQuery) {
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
