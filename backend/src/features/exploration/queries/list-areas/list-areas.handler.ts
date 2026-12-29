import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Area } from '../../../../common/types/area.enum.js';
import type { Database } from '../../../../database/types.js';
import { OngoingBattleService } from '../../../battle/services/ongoing-battle.service.js';
import { AREA_TYPES } from '../../mechanics/area-types.js';
import { ListAreasQuery } from './list-areas.query.js';

@QueryHandler(ListAreasQuery)
export class ListAreasHandler implements IQueryHandler<ListAreasQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly ongoingBattleService: OngoingBattleService,
  ) {}

  async execute({ userId }: ListAreasQuery) {
    return {
      areas: Object.values(Area).map((slug) => ({
        slug,
        types: AREA_TYPES[slug],
      })),
      isBattleOngoing: await this.ongoingBattleService.isBattleOngoing(
        this.db,
        userId,
      ),
    };
  }
}
