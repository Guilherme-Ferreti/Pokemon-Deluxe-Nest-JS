import { NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { TrainerRole } from '../../../../common/types/trainer-role.enum.js';
import type { Database } from '../../../../database/types.js';
import { StartTrainerBattleService } from '../../../battle/services/start-trainer-battle.service.js';
import { TrainerNotChallengeableException } from '../../exceptions/trainer-not-challengeable.exception.js';
import { TrainerOpponentService } from '../../services/trainer-opponent.service.js';
import { ChallengeTrainerCommand } from './challenge-trainer.command.js';

@CommandHandler(ChallengeTrainerCommand)
export class ChallengeTrainerHandler implements ICommandHandler<ChallengeTrainerCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly trainerOpponentService: TrainerOpponentService,
    private readonly startTrainerBattleService: StartTrainerBattleService,
  ) {}

  async execute({ userId, trainerId }: ChallengeTrainerCommand) {
    const opponent = await this.trainerOpponentService.findOpponent(this.db, {
      id: trainerId,
    });

    if (!opponent) throw new NotFoundException('Trainer not found.');

    const { role, trainer, team } = opponent;

    if (role !== TrainerRole.Trainer) {
      throw new TrainerNotChallengeableException();
    }

    await this.db.transaction((tx) =>
      this.startTrainerBattleService.startTrainerBattle(tx, userId, {
        trainer,
        team,
      }),
    );
  }
}
