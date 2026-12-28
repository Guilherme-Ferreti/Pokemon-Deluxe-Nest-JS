import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { and, eq } from 'drizzle-orm';
import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import { EliteFourRunStatus } from '../../../common/types/elite-four-run-status.enum.js';
import { regionName } from '../../../common/utils/region.js';
import gameConfig from '../../../config/game.config.js';
import {
  type EliteFourRun,
  eliteFourRuns,
} from '../../../database/schemas/elite-four-runs.schema.js';
import type { Transaction } from '../../../database/types.js';
import { MoneyService } from '../../economy/services/money.service.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import type { Turn } from '../engine/turn.js';
import { CHAMPION_STAGE } from '../mechanics/elite-four.js';

interface EndedBattle {
  id: string;
  status: BattleStatus;
  isFirstWin: boolean;
}

@Injectable()
export class BattleEliteFourRunService {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly moneyService: MoneyService,
    private readonly pokemonService: PokemonService,
  ) {}

  async advanceRun(
    tx: Transaction,
    userId: string,
    turn: Turn,
    { id, status, isFirstWin }: EndedBattle,
  ) {
    if (turn.battle.type !== BattleType.EliteFour) return;

    await this.pokemonService.lockOwner(tx, userId);

    const run = await this.findActiveRun(tx, id);

    if (!run) return;

    if (status !== BattleStatus.Won) {
      await this.updateRun(tx, run, { status: EliteFourRunStatus.Lost });
    } else if (run.stage < CHAMPION_STAGE) {
      await this.updateRun(tx, run, { stage: run.stage + 1 });
    } else {
      await this.crownChampion(tx, userId, turn, run, isFirstWin);
    }
  }

  private async findActiveRun(tx: Transaction, battleId: string) {
    const [run] = await tx
      .select()
      .from(eliteFourRuns)
      .where(
        and(
          eq(eliteFourRuns.battleId, battleId),
          eq(eliteFourRuns.status, EliteFourRunStatus.Active),
        ),
      );

    return run;
  }

  private async crownChampion(
    tx: Transaction,
    userId: string,
    turn: Turn,
    run: EliteFourRun,
    isFirstWin: boolean,
  ) {
    const championPrize = isFirstWin ? this.game.trainers.championPrize : 0;

    if (championPrize > 0) {
      await this.moneyService.add(tx, userId, championPrize);

      turn.log(
        BattleLogKind.Result,
        `You're the ${regionName(run.region)} Champion! You got ₽ ${championPrize.toLocaleString('en-US')}.`,
      );
    }

    await this.updateRun(tx, run, {
      status: EliteFourRunStatus.Won,
      championPrize,
    });
  }

  private async updateRun(
    tx: Transaction,
    { id }: EliteFourRun,
    changes: Partial<Pick<EliteFourRun, 'stage' | 'status' | 'championPrize'>>,
  ) {
    await tx.update(eliteFourRuns).set(changes).where(eq(eliteFourRuns.id, id));
  }
}
