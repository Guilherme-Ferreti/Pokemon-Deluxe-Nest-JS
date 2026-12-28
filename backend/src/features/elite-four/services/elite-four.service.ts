import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import { EliteFourRunStatus } from '../../../common/types/elite-four-run-status.enum.js';
import { TrainerRole } from '../../../common/types/trainer-role.enum.js';
import {
  type EliteFourRun,
  eliteFourRuns,
} from '../../../database/schemas/elite-four-runs.schema.js';
import type { Transaction } from '../../../database/types.js';
import { CHAMPION_STAGE } from '../../battle/mechanics/elite-four.js';
import { BattleStartTrainerService } from '../../battle/services/battle-start-trainer.service.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { TrainersOpponentService } from '../../trainers/services/trainers-opponent.service.js';
import { RunNotActiveException } from '../exceptions/run-not-active.exception.js';

@Injectable()
export class EliteFourService {
  constructor(
    private readonly pokemonService: PokemonService,
    private readonly trainersOpponentService: TrainersOpponentService,
    private readonly battleStartTrainerService: BattleStartTrainerService,
  ) {}

  /** A run only changes while its player is locked. */
  async lockPlayerAndFindActiveRun(tx: Transaction, userId: string) {
    await this.pokemonService.lockOwner(tx, userId);

    const [run] = await tx
      .select()
      .from(eliteFourRuns)
      .where(
        and(
          eq(eliteFourRuns.userId, userId),
          eq(eliteFourRuns.status, EliteFourRunStatus.Active),
        ),
      );

    return run;
  }

  async lockActiveRun(tx: Transaction, userId: string) {
    const run = await this.lockPlayerAndFindActiveRun(tx, userId);

    if (!run) throw new RunNotActiveException();

    return run;
  }

  async startNextBattle(
    tx: Transaction,
    { id, userId, region, stage }: EliteFourRun,
  ) {
    const opponent = await this.trainersOpponentService.findOpponent(
      tx,
      stage === CHAMPION_STAGE
        ? { region, role: TrainerRole.Champion }
        : { region, role: TrainerRole.EliteFour, position: stage },
    );

    if (!opponent) {
      throw new Error(`The ${region} Elite Four has no opponent ${stage}.`);
    }

    const battleId = await this.battleStartTrainerService.startTrainerBattle(
      tx,
      userId,
      {
        type: BattleType.EliteFour,
        trainer: opponent.trainer,
        team: opponent.team,
      },
    );

    await tx
      .update(eliteFourRuns)
      .set({ battleId })
      .where(eq(eliteFourRuns.id, id));
  }
}
