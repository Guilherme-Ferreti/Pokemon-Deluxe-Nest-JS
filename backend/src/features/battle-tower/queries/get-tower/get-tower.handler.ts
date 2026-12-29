import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { minutes } from '@nestjs/throttler';
import { and, desc, eq, gte, inArray } from 'drizzle-orm';
import { TowerRunStatus } from '../../../../common/types/tower-run-status.enum.js';
import type { TowerTeamMember } from '../../../../common/types/tower-team-member.js';
import gameConfig from '../../../../config/game.config.js';
import { species } from '../../../../database/schemas/species.schema.js';
import {
  type TowerRun,
  towerRuns,
} from '../../../../database/schemas/tower-runs.schema.js';
import { users } from '../../../../database/schemas/users.schema.js';
import type { Database } from '../../../../database/types.js';
import { describeFloor } from '../../../battle/mechanics/tower-floor.js';
import { BattleOngoingService } from '../../../battle/services/battle-ongoing.service.js';
import { BattleTowerRunService } from '../../../battle/services/battle-tower-run.service.js';
import { GetTowerQuery } from './get-tower.query.js';

@QueryHandler(GetTowerQuery)
export class GetTowerHandler implements IQueryHandler<GetTowerQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly battleOngoingService: BattleOngoingService,
    private readonly battleTowerRunService: BattleTowerRunService,
  ) {}

  async execute({ userId }: GetTowerQuery) {
    const [[player], activeRun, ongoingBattleId] = await Promise.all([
      this.db
        .select({
          bestTowerFloor: users.bestTowerFloor,
          battlePoints: users.battlePoints,
        })
        .from(users)
        .where(eq(users.id, userId)),
      this.battleTowerRunService.findActiveRun(this.db, userId),
      this.battleOngoingService.findOngoingBattleId(this.db, userId),
    ]);

    const { topFloor, playerTeamSize, boxPickerSize } = this.game.battleTower;

    return {
      ...player,
      topFloor,
      teamSize: playerTeamSize,
      boxPickerSize,
      isBattleOngoing: !!ongoingBattleId,
      activeRun: activeRun
        ? {
            ...(await this.describeActiveRun(activeRun)),
            isInBattle:
              !!ongoingBattleId && ongoingBattleId === activeRun.battleId,
          }
        : null,
      endedRun: activeRun ? null : await this.findRunThatJustEnded(userId),
    };
  }

  private async describeActiveRun({
    floor,
    battlePointsEarned,
    team,
  }: TowerRun) {
    const floorsClimbed = floor - 1;

    return {
      ...describeFloor(floor, this.game),
      floor,
      floorsClimbed,
      battlePointsEarned,
      isCheckpointReached:
        floorsClimbed > 0 &&
        describeFloor(floorsClimbed, this.game).isCheckpoint,
      team: await this.addSpecies(team),
    };
  }

  private async findRunThatJustEnded(userId: string) {
    const shownSince = new Date(
      Date.now() - minutes(this.game.battleTower.runSummaryMinutes),
    );

    const [run] = await this.db
      .select({
        floor: towerRuns.floor,
        battlePointsEarned: towerRuns.battlePointsEarned,
        isNewBest: towerRuns.isNewBest,
        team: towerRuns.team,
      })
      .from(towerRuns)
      .where(
        and(
          eq(towerRuns.userId, userId),
          eq(towerRuns.status, TowerRunStatus.Ended),
          gte(towerRuns.updatedAt, shownSince),
        ),
      )
      .orderBy(desc(towerRuns.createdAt))
      .limit(1);

    if (!run) return null;

    const { floor, team, ...rest } = run;

    return {
      ...rest,
      floorsClimbed: floor - 1,
      team: await this.addSpecies(team),
    };
  }

  private async addSpecies(team: TowerTeamMember[]) {
    const loaded = await this.db
      .select({
        id: species.id,
        name: species.name,
        portraits: species.portraits,
      })
      .from(species)
      .where(
        inArray(
          species.id,
          team.map(({ speciesId }) => speciesId),
        ),
      );

    return team.map((member) => ({
      ...member,
      // Always found: species are never deleted.
      species: loaded.find(({ id }) => id === member.speciesId)!,
    }));
  }
}
