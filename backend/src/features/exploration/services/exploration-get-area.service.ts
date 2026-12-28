import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Area } from '../../../common/types/area.enum.js';
import type { Database } from '../../../database/types.js';
import { BattleOngoingService } from '../../battle/services/battle-ongoing.service.js';
import { AREA_TYPES } from '../mechanics/area-types.js';

@Injectable()
export class ExplorationGetAreaService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly battleOngoingService: BattleOngoingService,
  ) {}

  async getArea(userId: string, area: Area) {
    const [encounter, isBattleOngoing] = await Promise.all([
      this.findEncounter(userId, area),
      this.battleOngoingService.isBattleOngoing(this.db, userId),
    ]);

    return {
      slug: area,
      types: AREA_TYPES[area],
      isBattleOngoing,
      encounter: encounter ?? null,
    };
  }

  private findEncounter(userId: string, area: Area) {
    return this.db.query.encounters.findFirst({
      columns: { level: true, gender: true, isShiny: true },
      with: {
        species: {
          columns: { name: true, types: true, sprites: true, traits: true },
        },
      },
      where: { userId, area },
    });
  }
}
