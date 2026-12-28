import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Area } from '../../../common/types/area.enum.js';
import type { Database } from '../../../database/types.js';
import { BattleOngoingService } from '../../battle/services/battle-ongoing.service.js';
import { AREA_TYPES } from '../mechanics/area-types.js';

@Injectable()
export class ExplorationListAreasService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly battleOngoingService: BattleOngoingService,
  ) {}

  async listAreas(userId: string) {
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
