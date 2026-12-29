import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Area } from '../../../../common/types/area.enum.js';
import type { Database } from '../../../../database/types.js';
import { BattleOngoingService } from '../../../battle/services/battle-ongoing.service.js';
import { AREA_TYPES } from '../../mechanics/area-types.js';
import { ListAreasQuery } from './list-areas.query.js';

@QueryHandler(ListAreasQuery)
export class ListAreasHandler implements IQueryHandler<ListAreasQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly battleOngoingService: BattleOngoingService,
  ) {}

  async execute({ userId }: ListAreasQuery) {
    return {
      areas: Object.values(Area).map((slug) => ({
        slug,
        types: AREA_TYPES[slug],
      })),
      isBattleOngoing: await this.battleOngoingService.isBattleOngoing(
        this.db,
        userId,
      ),
    };
  }
}
