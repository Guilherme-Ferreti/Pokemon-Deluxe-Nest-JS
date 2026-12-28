import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { TrainerRole } from '../../../common/types/trainer-role.enum.js';
import type { Database } from '../../../database/types.js';
import { BattleStartTrainerService } from '../../battle/services/battle-start-trainer.service.js';
import { TrainerNotChallengeableException } from '../exceptions/trainer-not-challengeable.exception.js';
import { TrainersOpponentService } from './trainers-opponent.service.js';

@Injectable()
export class TrainersChallengeService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly trainersOpponentService: TrainersOpponentService,
    private readonly battleStartTrainerService: BattleStartTrainerService,
  ) {}

  async challengeTrainer(userId: string, trainerId: string) {
    const opponent = await this.trainersOpponentService.findOpponent(this.db, {
      id: trainerId,
    });

    if (!opponent) throw new NotFoundException('Trainer not found.');

    const { role, trainer, team } = opponent;

    if (role !== TrainerRole.Trainer) {
      throw new TrainerNotChallengeableException();
    }

    await this.db.transaction((tx) =>
      this.battleStartTrainerService.startTrainerBattle(tx, userId, {
        trainer,
        team,
      }),
    );
  }
}
