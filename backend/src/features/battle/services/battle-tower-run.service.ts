import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { and, eq } from 'drizzle-orm';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import { TowerRunStatus } from '../../../common/types/tower-run-status.enum.js';
import type { TowerTeamMember } from '../../../common/types/tower-team-member.js';
import gameConfig from '../../../config/game.config.js';
import {
  type TowerRun,
  towerRuns,
} from '../../../database/schemas/tower-runs.schema.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { logExperienceGains } from '../engine/log-experience-gains.js';
import type { Turn } from '../engine/turn.js';
import { PokemonInTowerRunException } from '../exceptions/pokemon-in-tower-run.exception.js';
import { describeFloor } from '../mechanics/tower-floor.js';
import {
  healTeam,
  paidExperienceGains,
  teamAfterBattle,
} from '../mechanics/tower-team.js';
import { BattleExperienceService } from './battle-experience.service.js';

@Injectable()
export class BattleTowerRunService {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly pokemonService: PokemonService,
    private readonly battleExperienceService: BattleExperienceService,
  ) {}

  async findActiveRun(db: Database | Transaction, userId: string) {
    const [run] = await db
      .select()
      .from(towerRuns)
      .where(
        and(
          eq(towerRuns.userId, userId),
          eq(towerRuns.status, TowerRunStatus.Active),
        ),
      );

    return run;
  }

  async listPokemonIdsInRun(db: Database | Transaction, userId: string) {
    const run = await this.findActiveRun(db, userId);

    return run?.team.map(({ pokemonId }) => pokemonId) ?? [];
  }

  async ensurePokemonIsNotInRun(
    tx: Transaction,
    userId: string,
    { id, name }: { id: string; name: string },
  ) {
    const idsInRun = await this.listPokemonIdsInRun(tx, userId);

    if (idsInRun.includes(id)) throw new PokemonInTowerRunException(name);
  }

  /** Tells which floor was cleared, if any. */
  async advanceRun(
    tx: Transaction,
    userId: string,
    turn: Turn,
    { id, status }: { id: string; status: BattleStatus },
  ) {
    if (turn.battle.type !== BattleType.BattleTower) return undefined;

    await this.pokemonService.lockOwner(tx, userId);

    const run = await this.findActiveRun(tx, userId);

    if (run?.battleId !== id) return undefined;

    const team = teamAfterBattle(run.team, turn.state);
    const isWon = status === BattleStatus.Won;
    const advanced = isWon ? this.climb(run, team) : { ...run, team };

    if (isWon && advanced.floor <= this.game.battleTower.topFloor) {
      await this.updateRun(tx, advanced);
    } else {
      const paidTeam = await this.endRun(tx, advanced);

      turn.state.experienceGains = paidExperienceGains(paidTeam, turn.state);
      logExperienceGains(turn);
    }

    return isWon ? run.floor : undefined;
  }

  /** The Battle Points and the XP saved during the run are paid now. */
  async endRun(tx: Transaction, run: TowerRun) {
    const team = await this.payExperience(tx, run);
    const floorsClimbed = run.floor - 1;

    const [{ battlePoints, bestTowerFloor }] = await tx
      .select({
        battlePoints: users.battlePoints,
        bestTowerFloor: users.bestTowerFloor,
      })
      .from(users)
      .where(eq(users.id, run.userId));

    await tx
      .update(users)
      .set({
        battlePoints: battlePoints + run.battlePointsEarned,
        bestTowerFloor: Math.max(bestTowerFloor, floorsClimbed),
      })
      .where(eq(users.id, run.userId));

    await this.updateRun(tx, {
      ...run,
      team,
      status: TowerRunStatus.Ended,
      isNewBest: floorsClimbed > bestTowerFloor,
    });

    return team;
  }

  private climb(run: TowerRun, team: TowerTeamMember[]): TowerRun {
    const { isCheckpoint, battlePoints } = describeFloor(run.floor, this.game);

    return {
      ...run,
      team: isCheckpoint ? healTeam(team) : team,
      floor: run.floor + 1,
      battlePointsEarned: run.battlePointsEarned + battlePoints,
    };
  }

  private async payExperience(tx: Transaction, { userId, team }: TowerRun) {
    const earners = await this.battleExperienceService.lockEarners(
      tx,
      userId,
      team.map(({ pokemonId }) => pokemonId),
    );
    const paidTeam: TowerTeamMember[] = [];

    for (const member of team) {
      const earner = earners.find(({ id }) => id === member.pokemonId);

      paidTeam.push({
        ...member,
        payment: earner
          ? await this.battleExperienceService.pay(
              tx,
              earner,
              member.savedExperience,
            )
          : null,
      });
    }

    return paidTeam;
  }

  private async updateRun(
    tx: Transaction,
    { id, status, floor, team, battlePointsEarned, isNewBest }: TowerRun,
  ) {
    await tx
      .update(towerRuns)
      .set({ status, floor, team, battlePointsEarned, isNewBest })
      .where(eq(towerRuns.id, id));
  }
}
