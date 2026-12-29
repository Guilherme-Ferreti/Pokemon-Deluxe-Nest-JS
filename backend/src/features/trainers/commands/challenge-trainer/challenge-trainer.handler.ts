import { NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { TrainerRole } from '../../../../common/types/trainer-role.enum.js';
import type { Database } from '../../../../database/types.js';
import { BattleStartTrainerService } from '../../../battle/services/battle-start-trainer.service.js';
import { TrainerNotChallengeableException } from '../../exceptions/trainer-not-challengeable.exception.js';
import { TrainersOpponentService } from '../../services/trainers-opponent.service.js';
import { ChallengeTrainerCommand } from './challenge-trainer.command.js';

@CommandHandler(ChallengeTrainerCommand)
export class ChallengeTrainerHandler implements ICommandHandler<ChallengeTrainerCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly trainersOpponentService: TrainersOpponentService,
    private readonly battleStartTrainerService: BattleStartTrainerService,
  ) {}

  async execute({ userId, trainerId }: ChallengeTrainerCommand) {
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
